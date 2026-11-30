---
title: PlusOne AI
emoji: 💘
colorFrom: pink
colorTo: red
sdk: docker
app_port: 8000
pinned: false
---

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

## Deploy as a Hugging Face Docker Space

The folder is ready to run as a Docker Space:

1. Create a new Space at huggingface.co/new-space and choose **Docker**.
2. Push this `ai-service/` folder to the Space repository.
3. Add a Space secret named `AI_SERVICE_TOKEN` with a long random value.
4. Copy the Space URL (for example `https://your-name-plusone-ai.hf.space`).
5. In Vercel, set:

```env
AI_SERVICE_URL=https://your-name-plusone-ai.hf.space
AI_SERVICE_TOKEN=the-same-random-value
```

The Space builds from the included `Dockerfile`. The first request downloads the embedding and reranker models, so expect a slow cold start.

The free CPU tier is enough for this demo catalogue. It is not sized for production traffic.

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
