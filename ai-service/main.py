import json
import os
import time
from pathlib import Path
from typing import Literal

import httpx
from fastapi import FastAPI, Header, HTTPException
from pydantic import BaseModel, Field

from catalog import CATALOG
from recommendation import EMBEDDING_MODEL, INDEX_VERSION, RERANKER_MODEL, engine
from safety import safety_engine

app = FastAPI(title="PlusOne AI Service", version="1.0.0")
SERVICE_TOKEN = os.getenv("AI_SERVICE_TOKEN", "")
PROVIDER = "pollinations"


def check_token(token: str | None):
    if SERVICE_TOKEN and token != SERVICE_TOKEN:
        raise HTTPException(status_code=401, detail="Invalid AI service token")


class PlanRequest(BaseModel):
    prompt: str = Field(min_length=3, max_length=300)
    area: str | None = None
    budget: int = Field(default=500, ge=0, le=5000)
    preferences: list[str] = Field(default_factory=list)


class SafetyRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)
    context: dict = Field(default_factory=dict)


def provider_config():
    if os.getenv("OPENAI_API_KEY"):
        return "https://api.openai.com/v1/chat/completions", os.getenv("OPENAI_API_KEY"), os.getenv("AI_MODEL", "gpt-4o-mini"), "openai"
    if os.getenv("GROQ_API_KEY"):
        return "https://api.groq.com/openai/v1/chat/completions", os.getenv("GROQ_API_KEY"), os.getenv("AI_MODEL", "llama-3.1-8b-instant"), "groq"
    return "https://text.pollinations.ai/openai", None, os.getenv("AI_MODEL", "openai"), "pollinations"


def parse_json(text: str):
    cleaned = text.replace("```json", "").replace("```", "").strip()
    start = cleaned.find("{")
    end = cleaned.rfind("}")
    if start < 0 or end <= start:
        return None
    try:
        return json.loads(cleaned[start : end + 1])
    except json.JSONDecodeError:
        return None


def fallback_ideas(candidates: list[dict], prompt: str) -> list[dict]:
    return [
        {
            "id": f"fallback-{item['id']}-{index}",
            "sourceId": item["id"],
            "title": item["title"],
            "description": item["description"],
            "category": item["category"],
            "venue": item["venue"],
            "area": item["area"],
            "budget": item["budget"],
            "durationMin": item["duration_min"],
            "why": f"Retrieved for “{prompt[:90]}” and kept within the public-plan rules.",
            "safetyNotes": item["safety_notes"],
        }
        for index, item in enumerate(candidates[:3])
    ]


async def generate_plans(request: PlanRequest) -> dict:
    started = time.time()
    candidates = engine.retrieve(request.prompt, request.area, request.budget, request.preferences)
    if not candidates:
        return {"ideas": [], "provider": "curated-fallback", "fallback": True, "latencyMs": 0}

    candidate_text = "\n".join(
        f"- {item['id']}: {item['title']} | {item['venue']}, {item['area']} | {item['category']} | ₹{item['budget']} | tags: {', '.join(item['tags'])}"
        for item in candidates
    )
    system = "You are PlusOne's date-planning copilot. Only use candidate IDs from the list. Never invent a venue, address, or price. Return only valid JSON, no markdown."
    user = f"""User request: {request.prompt}
Area: {request.area or 'Bengaluru'}
Budget per person: ₹{request.budget}
Learned preferences: {', '.join(request.preferences) or 'none yet'}

Candidates:
{candidate_text}

Return exactly 3 plans:
{{"plans":[{{"candidateId":"id","title":"short title","description":"1-2 sentences","why":"why it fits","durationMin":90}}]}}
"""
    url, key, model, provider = provider_config()
    try:
        async with httpx.AsyncClient(timeout=40) as client:
            response = await client.post(
                url,
                headers={"Content-Type": "application/json", **({"Authorization": f"Bearer {key}"} if key else {})},
                json={"model": model, "messages": [{"role": "system", "content": system}, {"role": "user", "content": user}], "temperature": 0.45, "max_tokens": 1000},
            )
        if response.status_code != 200:
            raise RuntimeError(f"provider {response.status_code}")
        content = response.json()["choices"][0]["message"]["content"]
        parsed = parse_json(content) or {}
        plans = parsed.get("plans", [])
    except Exception:
        return {"ideas": fallback_ideas(candidates, request.prompt), "provider": "curated-fallback", "fallback": True, "latencyMs": round((time.time() - started) * 1000)}

    by_id = {item["id"]: item for item in candidates}
    ideas = []
    used = set()
    for plan in plans:
        candidate_id = plan.get("candidateId")
        if candidate_id not in by_id or candidate_id in used:
            continue
        candidate = by_id[candidate_id]
        used.add(candidate_id)
        ideas.append(
            {
                "id": f"ai-{candidate_id}-{len(ideas)}",
                "sourceId": candidate_id,
                "title": str(plan.get("title") or candidate["title"])[:80],
                "description": str(plan.get("description") or candidate["description"])[:240],
                "category": candidate["category"],
                "venue": candidate["venue"],
                "area": candidate["area"],
                "budget": candidate["budget"],
                "durationMin": max(30, min(180, int(plan.get("durationMin") or candidate["duration_min"]))),
                "why": str(plan.get("why") or "A public, low-pressure plan that fits the request.")[:160],
                "safetyNotes": candidate["safety_notes"],
            }
        )
    for item in fallback_ideas(candidates, request.prompt):
        if len(ideas) >= 3:
            break
        if item["sourceId"] not in used:
            ideas.append(item)
    if not ideas:
        return {"ideas": fallback_ideas(candidates, request.prompt), "provider": "curated-fallback", "fallback": True, "latencyMs": round((time.time() - started) * 1000)}
    return {"ideas": ideas[:3], "provider": provider, "fallback": any(i["id"].startswith("fallback-") for i in ideas), "latencyMs": round((time.time() - started) * 1000)}


@app.get("/health")
def health():
    return {
        "ok": True,
        "service": "plusone-ai",
        "embedding_model": EMBEDDING_MODEL,
        "reranker_model": RERANKER_MODEL,
        "index_version": INDEX_VERSION,
        "safety_model": "tfidf-logreg",
        "catalog_items": len(CATALOG),
    }


@app.post("/plan")
async def plan(request: PlanRequest, x_ai_token: str | None = Header(default=None)):
    check_token(x_ai_token)
    return await generate_plans(request)


@app.post("/safety/classify")
def classify(request: SafetyRequest, x_ai_token: str | None = Header(default=None)):
    check_token(x_ai_token)
    return safety_engine.classify(request.message, request.context)


@app.get("/metrics")
def metrics(x_ai_token: str | None = Header(default=None)):
    check_token(x_ai_token)
    eval_file = Path(__file__).parent / "evals" / "latest_results.json"
    results = json.loads(eval_file.read_text()) if eval_file.exists() else {}
    return {
        "service": "plusone-ai",
        "models": {"embedding": EMBEDDING_MODEL, "reranker": RERANKER_MODEL, "index": INDEX_VERSION, "safety": "tfidf-logreg"},
        "safety": safety_engine.eval_results,
        "evaluation": results,
    }
