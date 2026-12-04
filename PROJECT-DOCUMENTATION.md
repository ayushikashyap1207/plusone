# PlusOne — Project Documentation

**Don't swipe. Do something.**

PlusOne is a plan-first dating product for early-career India. Instead of starting with a face and a chat, it starts with a real plan: a public place, a specific time, a budget, and a reason to leave home. AI helps people create and choose plans, a safety layer governs the transition from chat to meeting, and an evaluation console makes the AI quality visible.

---

## 1. Executive summary

| | |
|---|---|
| **Product** | Plan-first dating with AI-assisted planning, safety intelligence, and a measurable quality layer |
| **Primary user** | 22–30 year olds who moved to a new city for their first job and want to meet people without another swipe feed |
| **Core loop** | Discover a plan → request to join → chat → pass the safety gate → meet → check in → leave private feedback |
| **AI layer** | Hybrid retrieval, cross-encoder reranking, preference memory, LLM plan generation, safety classification |
| **Application stack** | Next.js 15, React 19, TypeScript, Tailwind CSS, Turso/libSQL, Vercel |
| **AI stack** | Python, FastAPI, BM25, BGE-small embeddings, RRF, cross-encoder, TF-IDF + logistic regression |
| **Public demo** | `/demo` resets the Aarav/Meera/Admin story and logs a visitor in without setup |
| **Admin surface** | `/admin/ai` shows retrieval, safety, venue validity, latency, and model-comparison metrics |

The product is deliberately narrow. It does not try to be a social network, a payments product, or a general-purpose chatbot. It does one loop well, keeps trust decisions deterministic where possible, and uses AI as a bounded planning and assistance layer.

---

## 2. The problem and the product thesis

### The problem

Most dating products optimise for matching. They give people a stack of faces, a chat box, and very little help with the part that actually causes anxiety:

- What do we do?
- Where do we meet?
- How much will it cost?
- Is this place public and easy to leave?
- How do I know the other person is who they say they are?
- What happens if the conversation turns unsafe?

For someone who has just moved to a new city, the app can create more work than it removes. Safety is usually bolted on after the fact, and the burden of risk management falls disproportionately on women.

### The insight

**The date is the product. AI is the planning layer.**

A concrete plan lowers the pressure of a first meeting. It gives the conversation a job, makes the venue public by default, and creates a natural checkpoint before anyone meets. If the plan is good, the match has something to react to. If the plan is bad, the user can see that before spending an evening on it.

### Product principles

1. **Plan before match.** The feed is built around things worth leaving home for, not a stack of profiles.
2. **Safety is infrastructure.** Verification, public venues, guardian links, check-in, reporting, and mutual confirmation are part of the flow, not a settings page.
3. **AI is bounded.** AI can suggest, retrieve, rewrite, and classify. It cannot invent a venue, bypass validation, or make the final safety decision.
4. **Measure the machine.** Every AI surface should be explainable, testable, and safe to fail.
5. **Free-tier honesty.** The demo runs on a zero-cost stack. The product does not claim production-scale safety or moderation.

---

## 3. What the product does

### 3.1 Discover

The authenticated home feed shows real plans near the user: category, public venue, neighbourhood, budget, date, host, and a short reason for the plan. Users can filter by category, budget, and search text.

Why: a plan-first feed changes the first question from “Do I like this photo?” to “Would I actually do this?”

### 3.2 Create a plan

A user publishes:

- a specific plan title and description
- a category
- a budget per person
- a public venue and neighbourhood
- a day and time
- the reason the plan is worth doing
- a confirmation that the venue is public

The server validates the input and requires the public-place acknowledgement. The venue and safety details are shared only after a request is accepted.

### 3.3 AI Plan Copilot

The user describes a mood, budget, and neighbourhood. The Copilot returns three public plan ideas. The user chooses one, then edits and publishes it themselves.

The Copilot is not allowed to publish. It is a planning assistant, not an autonomous host. Every suggestion is validated against the curated venue catalogue, and the user remains the author of the final plan.

### 3.4 Requests

A request is a short note, not an application. The host can accept or decline. Accepted requests unlock the conversation and the plan details.

### 3.5 Chat

Chat exists to sort out the plan, not to become a pen-pal thread. Messages are persisted in the database and the client polls every three seconds. The chat surface includes a safety coach that detects OTP requests, payment scams, address requests, off-platform pressure, coercion, and harassment.

### 3.6 The safety gate

Both people must complete the same server-enforced checks before a date is confirmed:

1. Both accounts are verified.
2. The venue is public.
3. A guardian contact has been added.
4. Both people confirm the date.

No single client action can bypass the gate. The server checks the state of the date and both participants.

### 3.7 Guardian view

A trusted contact opens a read-only, tokenized page with the plan, venue, people, and check-in state. The link is copy-only in this version; no real email is sent.

### 3.8 Dates, check-in, and feedback

Confirmed dates have a place and time. Users can check in at the venue and leave private feedback after the date. Positive and negative feedback becomes preference memory for future AI planning.

### 3.9 Same Page game

Two people answer five low-stakes questions, guess each other's answers, and get a reveal with a compatibility score and shared plan ideas. The game is a conversation opener, not a personality test.

### 3.10 Trust desk

Admins can review verification requests, reports, users, and plan moderation. High-risk safety signals are routed to human review rather than auto-punished.

### 3.11 AI Quality Console

`/admin/ai` is an admin-only evaluation page. It shows:

- hybrid retrieval vs BM25-only retrieval
- Hit@3 and MRR
- safety precision, recall, and F1
- per-label safety performance
- venue validity, public-venue compliance, budget adherence, and schema validity
- retrieval latency
- the model/index version and evaluation date

The page reads a committed evaluation file, so the numbers are real measurements from the evaluation set rather than decorative dashboard values.

### 3.12 Public demo

`/demo` resets the shared demo database to a clean Aarav/Meera/Admin starting point, then logs the visitor in. The demo is intentionally resettable so anyone can follow the same story:

1. Aarav finds Meera's pottery plan and sends a request.
2. Meera accepts and opens the chat.
3. They pass the safety gate and add a guardian.
4. Aarav checks in and leaves feedback.
5. The visitor can try Plan Copilot, Same Page, and the trust desk.

### 3.13 Business case and the eLitmus angle

`/business` is a public page that answers the non-feature half of the brief:

- why the eLitmus base is a distribution advantage;
- the pH-verified badge and cohort matching;
- a one-city-first cold-start plan;
- the host and referral growth loop;
- venue, subscription, sponsored-plan, and revenue-share models;
- illustrative unit economics with explicit assumptions;
- a decision log of rejected alternatives;
- legal and compliance assumptions;
- product metrics, AI failure modes, and the honest safety disclaimer.

The page is written as a partnership proposal, not a claim that eLitmus has endorsed the product.

### 3.14 pH-verified demo badge

Demo users carry a `ph_verified` flag. The flag is seeded demo data, not a real eLitmus API call. It appears as a **pH verified** badge on plan cards, plan details, and the profile, alongside the existing ID-verified badge. The UI tooltip and the business page both label it as an eLitmus pH-verified demo signal.

This demonstrates the proposed trust layer without pretending a real integration exists.

---

## 4. Technology stack and why

| Layer | Technology | Why this choice |
|---|---|---|
| **Framework** | Next.js 15 App Router | One deployable codebase for the landing page, authenticated product, API routes, admin, and public guardian views. Server Components keep data reads close to the database; Route Handlers keep writes and auth checks explicit. |
| **UI runtime** | React 19 | The product is interaction-heavy: chat polling, the Same Page game, date gates, and the Copilot. React keeps those flows componentised. |
| **Language** | TypeScript | The product has many cross-cutting states: users, plans, requests, dates, safety checks, and AI responses. Types catch contract mistakes before deploy. |
| **Styling** | Tailwind CSS 3.4 | A small design system can be expressed as reusable utility classes and components without a heavy UI dependency. |
| **Typography** | Fraunces + Manrope | Fraunces gives the product an editorial, romantic voice; Manrope keeps forms, budgets, and safety labels readable. The pairing is the core of the “Modern Romantic” identity. |
| **Database** | Turso / libSQL | SQLite semantics and a simple SQL data model, but with remote persistence that works across Vercel serverless instances. Local development can use a plain libSQL file. |
| **Auth** | Custom HMAC session cookie + bcrypt | No external auth vendor, no per-user cost, and a flow that is easy to audit. The session is an HttpOnly, SameSite cookie signed with `AUTH_SECRET`. |
| **Validation** | Zod | Every external boundary — signup, plans, requests, messages, reports, AI output — is parsed and rejected with a clear error before it reaches the database. |
| **AI provider** | Pollinations by default; OpenAI or Groq optional | The demo needs a working AI path without a paid key. The provider is isolated behind one function so a paid model can be enabled with an environment variable. |
| **Recommendation** | BM25 + BGE-small embeddings + RRF + cross-encoder | Lexical retrieval is strong for exact plan vocabulary; dense retrieval handles paraphrases; RRF fuses both; a cross-encoder reranks the top candidates for relevance. |
| **Safety NLP** | TF-IDF + logistic regression + contextual rules | A transparent baseline that runs on CPU, returns probabilities, and is easy to evaluate. Rules cover high-precision patterns such as OTP and payment requests. |
| **AI service** | Python + FastAPI | The retrieval and evaluation ecosystem lives in Python. A separate service keeps model loading and inference out of the Next.js request path and gives the product a graceful fallback if the service is offline. |
| **Chat** | Persisted messages + 3-second polling | Simple, reliable, and free-tier friendly. No Pusher or WebSocket service to operate. |
| **Deployment** | Vercel + Turso | The app deploys as a standard Next.js project; the database is remote and serverless-safe. The AI service can run separately on a Docker host such as Hugging Face Spaces. |
| **Local fallback** | libSQL file database | The demo can run with zero cloud setup. `data/plusone.db` is used when `TURSO_DATABASE_URL` is empty. |
| **Quality** | Build checks, API smoke tests, manual two-user flow, offline AI evaluation | The product is validated at the build, API, UI, and model levels. |

### Why not a single all-in-Next AI layer?

The TypeScript Plan Copilot remains as a fallback, but the full AI layer lives in Python because:

- the retrieval stack (BM25, embeddings, cross-encoder) is mature in Python;
- model loading is expensive and should not compete with page rendering;
- the AI service can fail independently without taking down auth, plans, chat, or safety;
- evaluation can run offline against a committed dataset.

### Why no Pusher or Resend?

Both add paid or account-bound dependencies for features the demo does not need:

- chat uses authenticated polling every three seconds;
- guardian links are copy-only and do not send email.

Removing them keeps the stack free-tier and makes the local demo reproducible.

### Why AI does not own the safety gate

The safety gate is deterministic on purpose. Verification, public venue, guardian, and mutual confirmation are database checks. AI can warn, classify, and prioritise a human review, but it cannot confirm a date or punish a user on its own.

---

## 5. System architecture

```text
┌──────────────────────────────────────────────────────────────┐
│ Browser                                                      │
│ Landing · Demo · Auth · Discover · Plan · Chat · Dates       │
│ Same Page · Guardian · Admin                                 │
└───────────────────────────┬──────────────────────────────────┘
                            │ HTTPS
┌───────────────────────────▼──────────────────────────────────┐
│ Next.js 15 on Vercel                                         │
│                                                              │
│  Server Components ──► lib/queries.ts ──► Turso / libSQL     │
│  Route Handlers   ──► auth + Zod + rate limits               │
│  Safety gate      ──► deterministic server checks            │
│  Admin            ──► trust desk + AI quality console        │
└───────────────┬──────────────────────────────┬───────────────┘
                │                              │
                │ optional AI calls            │ public token
┌───────────────▼──────────────────┐   ┌───────▼───────────────┐
│ Python FastAPI AI service        │   │ Guardian read-only     │
│                                  │   │ date view              │
│  /plan                           │   └───────────────────────┘
│    BM25 + BGE + RRF              │
│    cross-encoder rerank          │
│    LLM generation + validation   │
│                                  │
│  /safety/classify                │
│    TF-IDF + logistic regression  │
│    contextual risk rules         │
│                                  │
│  /metrics                        │
│    committed evaluation results  │
└───────────────┬──────────────────┘
                │
┌───────────────▼──────────────────┐
│ Pollinations / OpenAI / Groq      │
│ optional LLM provider             │
└──────────────────────────────────┘
```

### Request lifecycle

- **Reads:** Server Components call query functions and render data on the server.
- **Writes:** Route Handlers authenticate the session, validate the payload with Zod, enforce rate limits, and write to Turso.
- **AI planning:** `/api/ai/plan` authenticates the user, applies a rate limit, gathers recent preference categories, calls the Python service, and falls back to the TypeScript Copilot if the service is unavailable.
- **Safety classification:** `/api/ai/safety` adds account context and calls the Python classifier. The chat UI shows an explainable warning; the regex coach remains as a fallback.
- **Chat:** The client polls the authenticated messages endpoint every three seconds.
- **Guardian:** A tokenized public route reads a limited date view without a login.

---

## 6. AI recommendation system

### 6.1 Pipeline

1. **Query understanding** — the user's prompt, area, budget, and learned category preferences.
2. **Lexical retrieval** — BM25 over a curated catalogue of public date plans.
3. **Dense retrieval** — BGE-small embeddings (`BAAI/bge-small-en-v1.5`) with cosine similarity.
4. **Fusion** — Reciprocal Rank Fusion combines the lexical and dense rankings.
5. **Reranking** — a cross-encoder (`cross-encoder/ms-marco-MiniLM-L-6-v2`) scores the top candidates against the query.
6. **Preference boost** — recent positive categories are boosted; negative feedback is subtracted.
7. **Budget and area checks** — plans outside the budget are filtered when enough alternatives remain.
8. **LLM generation** — the model may only use candidate IDs and must return structured JSON.
9. **Validation** — the server checks the venue, area, budget, duration, and schema before returning plans.
10. **Fallback** — if the provider or service fails, curated candidates are returned as plans.

### 6.2 Preference memory

Next.js records preference events in `preference_events` when a user:

- selects an AI-generated plan;
- creates a plan;
- requests a plan;
- leaves positive or negative date feedback.

The AI route aggregates recent categories over a 90-day window. Negative feedback subtracts from the category score, so the profile can move away from plans that did not work.

### 6.3 Guardrails

- The prompt is length-limited and checked for meaning.
- The LLM sees only curated candidate IDs.
- Venue, area, price, and duration come from the catalogue, not from the model.
- The output must match the expected JSON shape.
- Unsafe or malformed plans are discarded.
- The TypeScript Copilot remains available if the Python service is offline.

---

## 7. Safety intelligence

### 7.1 Labels

The classifier detects:

- safe
- OTP request
- payment scam
- address request
- harassment
- off-platform request
- coercion

### 7.2 Model and rules

The baseline is TF-IDF + logistic regression trained on synthetic examples. A rule layer covers high-precision patterns such as verification codes, money transfers, home addresses, off-platform numbers, coercion, and harassment. Contextual signals adjust the risk score:

- very new account
- previous reports
- unusually high request velocity
- missing verification

### 7.3 Explainable output

Every classification returns:

- label
- severity
- risk score
- confidence
- explanation
- evidence
- suggested action
- whether human review is required

### 7.4 Human-in-the-loop

High-risk signals are routed to human review. The product does not auto-ban, auto-report, or claim that the classifier is a production moderation system. The safety gate remains deterministic.

### 7.5 Evaluation

The safety evaluation uses a held-out synthetic set. The current committed results are:

| Metric | Result |
|---|---:|
| Safety precision (macro) | 91.47% |
| Safety recall (macro) | 86.79% |
| Safety F1 (macro) | 87.04% |
| Synthetic examples | 150 |
| Held-out messages | 38 |
| Labels | 7 |

These are demo-scale measurements, not a claim of real-world safety performance.

---

## 8. AI quality and evaluation

### 8.1 Recommendation evaluation

The evaluation set contains 21 natural-language plan queries across categories, areas, and budgets. It compares BM25-only retrieval with the hybrid pipeline.

| Metric | BM25-only | Hybrid + cross-encoder |
|---|---:|---:|
| Hit@3 | 90.48% | **100%** |
| MRR | 0.8929 | **1.0** |
| Average retrieval latency | — | **347 ms** |

### 8.2 Plan quality checks

| Check | Result |
|---|---:|
| Venue validity | 100% |
| Public-venue compliance | 100% |
| Budget adherence | 100% |
| Schema validity | 100% |
| Fallback rate | 0.0% |

### 8.3 What the console does not claim

The console is an evaluation tool, not a safety certificate. The numbers are synthetic and demo-scale. A production system would need:

- real, consented evaluation data;
- adversarial and multilingual testing;
- calibration and drift monitoring;
- human review queues with service-level targets;
- red-team review before any safety claim.

---

## 9. Data model

| Table | Purpose |
|---|---|
| `users` | Account, profile, area, verification, preferences, suspension |
| `plans` | Public date plan, venue, budget, category, time, host |
| `requests` | Short note from a guest to a host, with status |
| `conversations` | One thread per accepted plan/request pair |
| `messages` | Persisted chat messages |
| `dates` | Confirmed date, safety-gate state, check-in, feedback |
| `reports` | User reports and moderation status |
| `game_answers` | Same Page answers |
| `game_sessions` | Game state and reveal |
| `game_guesses` | Guesses for the reveal |
| `rate_limits` | Server-side request throttling |
| `app_meta` | Schema/seed metadata |
| `preference_events` | AI preference memory and feedback signals |

The data model is intentionally relational and small. Safety state lives next to the date it protects, not in a separate analytics system.

---

## 10. Security and privacy choices

- Session cookies are HttpOnly, SameSite, and signed with `AUTH_SECRET`.
- Passwords are hashed with bcrypt.
- Every write route re-checks the session and ownership.
- Zod validates request bodies and AI output.
- Rate limits are stored server-side.
- Exact addresses are not part of the public plan; the venue is public by design.
- Venue and safety details unlock only after a request is accepted.
- Guardian links are tokenized and read-only.
- Demo mode is gated by `DEMO_MODE`; turning it off disables one-click accounts and reset.
- No Pusher, no Resend, no external auth vendor.

### Honest limitations

- The safety classifier is a baseline trained on synthetic data.
- The demo is not a production moderation system.
- Payments are not implemented.
- Guardian links are copy-only; no real email is sent.
- Chat is polling-based, not real-time WebSockets.
- The AI service is optional; the TypeScript fallback keeps the product usable.

---

## 11. Scope of work completed

| Workstream | Delivered |
|---|---|
| **Product** | Landing page, auth, discover feed, plan creation, requests, chat, safety gate, guardian view, dates, check-in, feedback, Same Page game, trust desk, premium page, public demo |
| **Design** | Modern Romantic system: Fraunces + Manrope, deep wine/ivory/berry/blush/sand/sage palette, visible heart background, responsive layouts |
| **AI planning** | Python FastAPI service, BM25 + BGE-small + RRF + cross-encoder, LLM generation, validation, preference memory, fallback |
| **AI safety** | TF-IDF/logistic baseline, contextual rules, risk scoring, explanations, human-review routing, synthetic evaluation |
| **Quality** | `/admin/ai` console, retrieval comparison, safety metrics, venue/budget/schema checks, latency |
| **Business case** | `/business` page: eLitmus distribution, pH badge, cold start, growth loop, revenue model, unit economics, decision log, legal summary, AI failure modes |
| **Infrastructure** | Turso/libSQL schema and seeds, Vercel-ready Next.js app, Dockerfile for the AI service, local file-database fallback |
| **Documentation** | Full product documentation, PDF, product walkthrough deck with AI quality slide, AI service README, deployment notes |

---

## 12. Running the project

### Next.js app

```bash
cd plusone
npm install
npm run dev
```

Open `http://localhost:3000`.

### Python AI service

```bash
cd plusone/ai-service
python3 -m pip install -r requirements.txt
uvicorn main:app --host 127.0.0.1 --port 8000
```

Set in `.env.local`:

```env
AI_SERVICE_URL=http://127.0.0.1:8000
AI_SERVICE_TOKEN=
```

### Evaluation

```bash
cd plusone/ai-service
python3 evals/run_evals.py
```

This writes `evals/latest_results.json`, which powers `/admin/ai`.

### Production environment

```env
AUTH_SECRET=...
COOKIE_SECURE=true
DEMO_MODE=true
NEXT_PUBLIC_APP_URL=https://plusone-taupe-seven.vercel.app
TURSO_DATABASE_URL=libsql://...
TURSO_AUTH_TOKEN=...
AI_SERVICE_URL=
AI_SERVICE_TOKEN=
```

The Turso token must have **write** permission so the app can create its schema and reset the demo.

### AI service hosting

The `ai-service/` folder includes a Dockerfile and is ready for a Hugging Face Docker Space on port 8000. Set `AI_SERVICE_TOKEN` in the Space and the same value in Vercel, then set `AI_SERVICE_URL` to the Space URL.

---

## 13. Repository map

```text
plusone/
  app/
    page.tsx                 Landing
    demo/                    Public demo + reset
    login/ signup/           Auth
    app/                     Authenticated product
      page.tsx               Discover
      plans/                 Create, detail, Copilot
      requests/              Incoming/outgoing
      chats/                 Conversation list + chat
      dates/                 Safety gate, check-in, feedback
      play/                  Same Page
      profile/ premium/      Account surfaces
    admin/                   Trust desk
    admin/ai/                AI Quality Console
    guardian/[token]/        Read-only guardian view
    safety/ legal/           Safety centre and legal
    api/                     Auth, plans, requests, chat, dates,
                             demo reset, AI proxy, admin
  components/                UI and product components
  lib/                       DB, auth, queries, AI client, preferences
  ai-service/                FastAPI, retrieval, safety, evals
  data/                      Local SQLite demo database
  deliverables/              PDFs and deck
  DOCUMENTATION.md           Full product documentation
  PROJECT-DOCUMENTATION.md   This document
```

---

## 14. Current status

- The full product runs locally with the file database.
- The AI service runs locally and is evaluated offline.
- The business case (`/business`), expanded legal page, and pH-verified demo badge are in place.
- The Next.js app is deployed on Vercel at `https://plusone-taupe-seven.vercel.app`.
- The production database connection requires a Turso token with **write** permission; a read-only token produces `BLOCKED: SQL write operations are forbidden`.
- The Python AI service is optional in production. If `AI_SERVICE_URL` is unset or unreachable, the TypeScript Copilot and regex safety coach keep the product usable.
- All AI evaluation numbers are synthetic and demo-scale. They are not a production safety claim.

---

*PlusOne is a demonstration product built to show a complete plan-first dating loop, a bounded AI planning layer, a deterministic safety gate, and an honest evaluation surface.*
