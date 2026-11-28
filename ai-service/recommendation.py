import math
import re
import threading
from typing import Any

import numpy as np
from rank_bm25 import BM25Okapi
from sentence_transformers import CrossEncoder, SentenceTransformer

from catalog import CATALOG

EMBEDDING_MODEL = "BAAI/bge-small-en-v1.5"
RERANKER_MODEL = "cross-encoder/ms-marco-MiniLM-L-6-v2"
INDEX_VERSION = "catalog-v1"


def tokens(value: str) -> list[str]:
    return re.findall(r"[a-z0-9]+", value.lower())


def document(item: dict[str, Any]) -> str:
    return " | ".join(
        [
            item["title"],
            item["description"],
            item["category"],
            item["venue"],
            item["area"],
            " ".join(item["tags"]),
            "public first date",
        ]
    )


class RecommendationEngine:
    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._loaded = False
        self.embedder: SentenceTransformer | None = None
        self.reranker: CrossEncoder | None = None
        self.bm25: BM25Okapi | None = None
        self.embeddings: np.ndarray | None = None
        self.docs = [document(item) for item in CATALOG]
        self.by_id = {item["id"]: item for item in CATALOG}

    def load(self) -> None:
        if self._loaded:
            return
        with self._lock:
            if self._loaded:
                return
            self.embedder = SentenceTransformer(EMBEDDING_MODEL)
            self.reranker = CrossEncoder(RERANKER_MODEL)
            self.bm25 = BM25Okapi([tokens(doc) for doc in self.docs])
            self.embeddings = self.embedder.encode(
                self.docs,
                normalize_embeddings=True,
                show_progress_bar=False,
            )
            self._loaded = True

    def _bm25_rank(self, query: str) -> list[tuple[str, float]]:
        assert self.bm25 is not None
        scores = self.bm25.get_scores(tokens(query))
        order = np.argsort(scores)[::-1]
        return [(CATALOG[i]["id"], float(scores[i])) for i in order if scores[i] > 0][:20]

    def _dense_rank(self, query: str) -> list[tuple[str, float]]:
        assert self.embedder is not None and self.embeddings is not None
        query_vector = self.embedder.encode([query], normalize_embeddings=True, show_progress_bar=False)[0]
        scores = self.embeddings @ query_vector
        order = np.argsort(scores)[::-1]
        return [(CATALOG[i]["id"], float(scores[i])) for i in order][:20]

    def _rrf(self, lexical: list[tuple[str, float]], dense: list[tuple[str, float]]) -> list[str]:
        scores: dict[str, float] = {}
        for source in (lexical, dense):
            for rank, (item_id, _) in enumerate(source, start=1):
                scores[item_id] = scores.get(item_id, 0.0) + 1.0 / (60 + rank)
        return [item_id for item_id, _ in sorted(scores.items(), key=lambda row: row[1], reverse=True)]

    def retrieve(
        self,
        query: str,
        area: str | None = None,
        budget: int = 500,
        preferences: list[str] | None = None,
        use_rerank: bool = True,
    ) -> list[dict[str, Any]]:
        self.load()
        lexical = self._bm25_rank(query)
        dense = self._dense_rank(query)
        fused = self._rrf(lexical, dense)
        candidates = [self.by_id[item_id] for item_id in fused]

        # Give the requested area and learned category preferences a small boost.
        preferences = [p.lower() for p in (preferences or [])]
        area_lower = (area or "").lower()

        def boost(item: dict[str, Any]) -> float:
            score = 0.0
            if area_lower and area_lower in item["area"].lower():
                score += 0.25
            if item["category"].lower() in preferences:
                score += 0.18
            if item["budget"] <= budget:
                score += 0.08
            return score

        candidates = sorted(candidates, key=lambda item: boost(item), reverse=True)

        if use_rerank and self.reranker is not None:
            top = candidates[:12]
            pairs = [(query, document(item)) for item in top]
            rerank_scores = self.reranker.predict(pairs)
            reranked = sorted(
                zip(top, rerank_scores),
                key=lambda row: float(row[1]) + boost(row[0]),
                reverse=True,
            )
            candidates = [item for item, _ in reranked] + candidates[12:]
            score_map = {item["id"]: float(score) for item, score in reranked}
        else:
            score_map = {}

        budget_filtered = [item for item in candidates if item["budget"] <= budget]
        if len(budget_filtered) < 3:
            budget_filtered = candidates

        return [
            {
                **item,
                "retrieval_score": round(score_map.get(item["id"], 0.0), 4),
                "preference_match": item["category"].lower() in preferences,
            }
            for item in budget_filtered[:6]
        ]

    def metrics_for_query(self, query: str, expected_category: str, area: str | None = None, budget: int = 500) -> dict[str, Any]:
        """Small retrieval-only evaluation: BM25 vs hybrid + rerank."""
        self.load()
        lexical = [item_id for item_id, _ in self._bm25_rank(query)]
        hybrid = [item["id"] for item in self.retrieve(query, area=area, budget=budget)]
        lexical_cat = [self.by_id[item_id]["category"] for item_id in lexical[:5]]
        hybrid_cat = [self.by_id[item_id]["category"] for item_id in hybrid[:5]]
        return {
            "lexical_hit@3": expected_category in lexical_cat[:3],
            "hybrid_hit@3": expected_category in hybrid_cat[:3],
            "lexical_mrr": next((1.0 / (i + 1) for i, c in enumerate(lexical_cat) if c == expected_category), 0.0),
            "hybrid_mrr": next((1.0 / (i + 1) for i, c in enumerate(hybrid_cat) if c == expected_category), 0.0),
        }


engine = RecommendationEngine()
