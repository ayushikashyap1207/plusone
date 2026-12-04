# PlusOne

**Don’t swipe. Do something.**

PlusOne is a plan-first dating app for early-career people building a life in a new city. Instead of an endless stack of profiles, users find a real plan—pottery, a food walk, a comedy open mic—and meet through the activity. Before any first date, both people pass a safety gate.

The core loop is a real two-user flow:

> sign up → create/browse a plan → request → accept → chat → safety gate → confirmed date → check-in → feedback → admin review

This version is prepared for a **Vercel + Turso** deployment. It keeps a local SQLite fallback so the demo runs with zero setup.

## Documentation

- **Project overview (tech stack + work):** [PROJECT-DOCUMENTATION.md](PROJECT-DOCUMENTATION.md) · [PDF](deliverables/PlusOne-Project-Documentation.pdf)
- **Submission answers (business, growth, revenue, legal):** [SUBMISSION-ANSWERS.md](SUBMISSION-ANSWERS.md)
- **Full documentation:** [DOCUMENTATION.md](DOCUMENTATION.md)
- **PDF documentation:** [PlusOne-Documentation.pdf](deliverables/PlusOne-Documentation.pdf)
- **Product walkthrough deck:** [PlusOne-Product-Walkthrough.pptx](deliverables/PlusOne-Product-Walkthrough.pptx)

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Aarav — new to Bengaluru | `aarav@demo.com` | `demo1234` |
| Meera — host with a plan | `meera@demo.com` | `demo1234` |
| Admin — trust desk | `admin@demo.com` | `demo1234` |

The public demo route is:

```text
/demo
```

It resets the shared demo database to a clean starting point and logs you in as **Aarav**, **Meera**, or the **Admin**. The header also has a demo account switcher.

The login page has one-click demo buttons when `DEMO_MODE=true`.

For a public evaluation demo, set `DEMO_MODE=true` so `/demo` can reset and log in visitors. For a production launch, set `DEMO_MODE=false`; the seeded password accounts still work, but the reset shortcut is disabled.

## What is implemented

- Email/password auth, bcrypt hashes, signed HttpOnly sessions
- Profiles with verification status
- Plan feed, filters, create-plan flow
- **Plan Copilot:** real AI-assisted planning with prompt parsing, curated retrieval, structured output, validation, and a curated fallback
- **Same Page** game: ten low-stakes cards, shared-answer profiles, guess rounds, and plan ideas
- Requests: send, accept, decline, matched conversation
- Chat with 3-second polling and a safety coach for OTP/money/address/phone-number language
- Copyable guardian link
- Server-enforced safety gate:
  - Both people ID-verified
  - Public venue
  - Guardian added
  - Mutual confirmation
- Tokenized guardian read-only page
- Check-in: “I’m here” / “I’m safe”
- Private post-date feedback
- Admin trust desk: verification, reports, users, plan moderation, suspend/restore
- Simulated Plus membership
- Rate limits on login, signup, messages, requests, and reports
- Security headers
- Health endpoint at `/api/health`
- Local SQLite fallback for development

## Run locally

Requirements: **Node.js 22+**.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

No database setup is required. The app uses `data/plusone.db` via libSQL when `TURSO_DATABASE_URL` is empty. The schema is created and seeded on the first request.

Reset the local demo:

```bash
# Stop the dev server first
npm run db:reset
npm run dev
```

Optional environment file:

```bash
cp .env.example .env.local
```

## Deploy on Vercel

Vercel Functions do not provide a persistent local filesystem. For production, use **Turso** (libSQL) for the database.

### 1. Create a Turso database

Create a free Turso account, then create a database named `plusone`. Copy the database URL and create an auth token.

Set:

```env
TURSO_DATABASE_URL=libsql://...
TURSO_AUTH_TOKEN=...

# Optional Python AI service
AI_SERVICE_URL=
AI_SERVICE_TOKEN=
```

The schema and demo data are created automatically on the first request. The seed is protected by a database-level lock for concurrent cold starts.

### 2. Set Vercel environment variables

```env
AUTH_SECRET=<long-random-string>
COOKIE_SECURE=true
DEMO_MODE=false
NEXT_PUBLIC_APP_URL=https://your-project.vercel.app

TURSO_DATABASE_URL=libsql://...
TURSO_AUTH_TOKEN=...

# Optional Python AI service
AI_SERVICE_URL=
AI_SERVICE_TOKEN=
```

- `AUTH_SECRET` must be long and random. Never use the local fallback in production.
- `COOKIE_SECURE=true` is required for HTTPS.
- `DEMO_MODE=false` disables the demo admin bypass. Use the seeded credentials for evaluation.
- `NEXT_PUBLIC_APP_URL` is used in guardian links.

### 3. Import and deploy

Push the repository to GitHub and import it into Vercel. Vercel detects Next.js automatically. Add the environment variables for **Production, Preview, and Development**, then deploy.

After deployment, check:

```text
https://your-project.vercel.app/api/health
```

It returns:

```json
{
  "ok": true,
  "database": "turso",
  "chat": "polling"
}
```

## Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `AUTH_SECRET` | Production | HMAC secret for session cookies |
| `COOKIE_SECURE` | Production | Set `true` on HTTPS |
| `DEMO_MODE` | Yes | Set `false` in production |
| `NEXT_PUBLIC_APP_URL` | Production | Guardian link base URL |
| `TURSO_DATABASE_URL` | Vercel | Remote libSQL database |
| `TURSO_AUTH_TOKEN` | Vercel | Turso auth token |
| `AI_SERVICE_URL` | Optional | Python AI service URL |
| `AI_SERVICE_TOKEN` | Optional | Internal AI service token |

## AI system

The product now supports a standalone Python AI service:

```text
ai-service/
  main.py                 FastAPI endpoints
  recommendation.py       BM25 + BGE embeddings + RRF + cross-encoder
  safety.py               TF-IDF logistic baseline + contextual rules
  evals/                  plan queries, evaluation runner, latest results
```

Start it locally:

```bash
cd ai-service
python3 -m pip install -r requirements.txt
uvicorn main:app --host 127.0.0.1 --port 8000
```

Then set in `.env.local`:

```env
AI_SERVICE_URL=http://127.0.0.1:8000
AI_SERVICE_TOKEN=
```

If the service is unavailable, Next.js falls back to the TypeScript Plan Copilot and regex safety warnings. The product remains usable.

Endpoints:

- `POST /plan` — hybrid retrieval + cross-encoder + LLM + validation
- `POST /safety/classify` — explainable risk classification
- `GET /metrics` — evaluation results
- `GET /health`

Admin evaluation page:

```text
/admin/ai
```

The page reads `ai-service/evals/latest_results.json` and shows retrieval comparison, safety precision/recall/F1, venue validity, and latency.

### Current evaluation

- Hybrid retrieval Hit@3: **100%**
- BM25-only Hit@3: **90.48%**
- Hybrid MRR: **1.0**
- Safety precision: **91.47%**
- Safety recall: **86.79%**
- Safety F1: **87.04%**
- Retrieval latency: **347 ms**

These are synthetic, demo-scale evaluation results. They are not a production safety claim.

## Visual system

The interface uses the **Modern Romantic** palette:

- **Deep Wine** `#24121C`
- **Warm Ivory** `#F8F1E7`
- **Berry Pink** `#C43D68`
- **Soft Blush** `#E8B9C5`
- **Muted Sand** `#D9CBB9`
- **Sage Green** `#71816A`

Typography:

- **Fraunces** for display and editorial headings
- **Manrope** for body, navigation, forms, and interface text

The background uses a subtle, low-opacity heart pattern in the brand palette.

Date cards and date plans use one of seven category covers in `public/date-types/`:

- Food
- Creative
- Outdoors
- Books
- Music
- Games
- Film

The AI-generated covers were produced with Pollinations from category-specific editorial still-life prompts. Palette-matched SVG fallbacks are included so the cards still render if an image is unavailable.

## Architecture

```text
Next.js App Router on Vercel
  ├── Server Components → lib/queries.ts → libSQL/Turso
  ├── Route Handlers → auth, plans, requests, chat, safety, admin
  ├── Chat → 3-second polling
  ├── Guardian → copyable tokenized link
  ├── Optional Python AI service → hybrid RAG, safety classifier, metrics
  └── Local fallback → data/plusone.db via libSQL file mode
```

### Same Page game

`/app/play` adds a lightweight compatibility game:

1. A user answers ten `This or That` cards.
2. PlusOne compares their answers with other people in the same city.
3. It shows only the signals they share—never a public compatibility score.
4. Each match comes with three plan ideas built from the overlap.
5. Two people can start a five-question guess round.
6. When both have guessed, the app reveals:
   - how many answers each person guessed correctly
   - what they share
   - three date plans to turn into a real PlusOne plan

The game is deterministic and explainable. It is an icebreaker, not a personality test or a safety guarantee. The normal plan request, chat, safety gate, guardian, and check-in flow still applies.

### Plan Copilot

`/app/plans/new` includes a Plan Copilot:

1. The user describes a mood, area, and budget.
2. It retrieves from a curated Bengaluru date catalogue.
3. An LLM generates three structured plans using only those candidate venues.
4. The server validates the venue, category, area, and budget.
5. If the model fails or returns invalid output, it falls back to curated plans.
6. Gibberish or unintelligible prompts are rejected with a friendly clarification message.

By default it uses the free Pollinations text endpoint, so the assignment does not require a paid API key. If `OPENAI_API_KEY` or `GROQ_API_KEY` is set, the provider layer uses that instead. `AI_MODEL` can override the model name.

The AI never invents a venue or changes the candidate metadata. It suggests; the user edits and publishes.

### Why this stack

- **Next.js** keeps the product, API, auth, and landing page in one deployable app.
- **libSQL/Turso** keeps the SQLite developer experience but works across Vercel serverless instances.
- **Zod** validates every request boundary.
- **bcrypt** protects passwords.
- **Signed HttpOnly cookies** keep the session stateless and server-verified.

### Authorization

Authentication is a signed session cookie. Authorization is checked on every server route:

- `/app` requires a session.
- `/admin` and `/api/admin/*` require the admin role.
- Chat requires conversation membership.
- Date actions require host/guest membership.
- Plan requests are city-scoped, cannot target your own plan, and are rate-limited.
- The safety gate is recomputed server-side; the client cannot toggle it directly.
- Admin APIs return `401`/`403` JSON, not redirects.

See `lib/auth.ts`, `lib/queries.ts`, and the route handlers under `app/api/`.

## Project layout

```text
app/                 pages, API routes, guardian view, admin
components/          UI and client interactions
lib/                 db, seed, auth, queries, rate limits, game logic
data/                local libSQL database (ignored by git)
public/              icon
Dockerfile           optional container deployment
deliverables/        product walkthrough PPTX + PDF
deck-assets/         screenshots used in the deck
```

## Current limitations

- ID verification and Plus payments are simulated.
- Chat uses 3-second polling rather than WebSockets.
- Guardian emails are not sent; the guardian link is copyable from the safety gate.
- No block-list table yet.
- Same Page uses seeded answers for demo profiles. New users start with an empty deck.
- No admin audit log yet.
- No end-to-end browser test suite yet.
- Demo accounts use shared passwords. Disable demo mode and rotate credentials before any real launch.

## Next steps

1. Add block lists, device bans, and admin audit logs.
2. Add scheduled check-in reminders.
3. Replace simulated verification with a licensed ID vendor.
4. Add Razorpay/Stripe subscriptions and venue payouts.
5. Add Playwright tests for the two-user flow.
6. Add Plan Copilot with a constrained LLM + RAG and evaluation.
7. Launch one city with 1,000 verified users, 100 founding hosts, and 10 venue partners.

## Submission notes

- The app is a working product demo, not a production safety guarantee.
- Seed profiles, plans, messages, and reports are fictional.
- No real ID documents, payments, emails, or meetings are used in the local demo.
- See `/safety` and `/legal` for the product’s safety and privacy position.
