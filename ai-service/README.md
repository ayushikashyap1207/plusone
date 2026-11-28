# PlusOne AI Service

A standalone Python service for PlusOne's AI layer.

## Models

- **Embeddings:** `BAAI/bge-small-en-v1.5`
- **Reranker:** `cross-encoder/ms-marco-MiniLM-L-6-v2`
- **Safety classifier:** TF-IDF + logistic regression baseline trained on synthetic examples

No real user chats are used for training.

## Run locally

```bash
cd ai-service
python3 -m pip install -r requirements.txt
uvicorn main:app --host 127.0.0.1 --port 8000
```

Next.js calls it when `AI_SERVICE_URL` is set:

```env
AI_SERVICE_URL=http://127.0.0.1:8000
AI_SERVICE_TOKEN=
```

If the service is unavailable, the Next.js app uses its existing TypeScript Plan Copilot and regex safety fallback.

## Endpoints

- `GET /health`
- `POST /plan`
- `POST /safety/classify`
- `GET /metrics`

## Evaluation

```bash
python3 evals/run_evals.py
```

Writes `evals/latest_results.json`, which powers `/admin/ai` in the Next.js app.

The evaluation compares BM25-only retrieval with hybrid retrieval + cross-encoder reranking, and reports safety precision/recall/F1 on a held-out synthetic set.
