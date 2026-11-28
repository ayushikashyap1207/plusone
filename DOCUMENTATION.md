# PlusOne — Complete Project Documentation

**Version:** 1.0  
**Product:** PlusOne — plan-first dating with a safety gate and AI-assisted planning  
**Current demo:** `http://localhost:3000`  
**Repository:** [github.com/ayushikashyap1207/plusone](https://github.com/ayushikashyap1207/plusone)  
**Walkthrough deck:** `deliverables/PlusOne-Product-Walkthrough.pptx`

---

## Table of contents

1. [Executive summary](#1-executive-summary)
2. [Product thesis](#2-product-thesis)
3. [Target user](#3-target-user)
4. [Feature map](#4-feature-map)
5. [User journeys](#5-user-journeys)
6. [System architecture](#6-system-architecture)
7. [Technology stack](#7-technology-stack)
8. [Project structure](#8-project-structure)
9. [Data model](#9-data-model)
10. [Authentication and authorization](#10-authentication-and-authorization)
11. [AI Plan Copilot](#11-ai-plan-copilot)
12. [Same Page game](#12-same-page-game)
13. [Safety and trust](#13-safety-and-trust)
14. [Admin trust desk](#14-admin-trust-desk)
15. [Design system](#15-design-system)
16. [Local development](#16-local-development)
17. [Environment variables](#17-environment-variables)
18. [Vercel deployment](#18-vercel-deployment)
19. [Public demo mode](#19-public-demo-mode)
20. [API reference](#20-api-reference)
21. [Verification and testing](#21-verification-and-testing)
22. [Known limitations](#22-known-limitations)
23. [Roadmap](#23-roadmap)
24. [Submission checklist](#24-submission-checklist)
25. [Troubleshooting](#25-troubleshooting)

---

## 1. Executive summary

PlusOne is a working, mobile-first dating product for early-career professionals who have recently moved to a new city.

The product flips the usual dating-app order:

> Instead of browsing profiles and then trying to invent a reason to meet, users start with a real plan and meet through the activity.

A first date must pass a server-enforced **safety gate**:

- Both people are ID-verified.
- The date is in a public venue.
- A guardian has the plan.
- Both people mutually confirm.

The product also includes an AI-assisted **Plan Copilot**, a **Same Page** compatibility game, realtime-ish chat, check-ins, post-date feedback, and an admin trust desk.

The implementation is designed to run on **Vercel + Turso** at zero cost for a demo. It does not require Pusher or Resend.

---

## Visual overview

![PlusOne landing page](deck-assets/01-landing.png)

*Landing page with the Modern Romantic palette, AI-generated date imagery, and the plan-first promise.*

![Plan Copilot](deck-assets/05-plan-copilot.png)

*Plan Copilot: natural-language date planning with retrieval, structured output, validation, and fallback.*

![Same Page](deck-assets/12-same-page.png)

*Same Page: a low-stakes game that produces shared signals and real date-plan ideas.*

---

## 2. Product thesis

### The problem

Most dating apps optimise for attention:

- More swiping
- More matches
- More chatting
- Fewer actual dates

For early-career users who have just moved for their first job, this is a bad fit. They are time-poor, rebuilding a social circle, and cautious about safety. They do not need another feed. They need a plan they can say yes to.

### The insight

> **The date is the product. Not the profile, match, or message.**

A plan gives people:

- A reason to meet
- A built-in conversation topic
- A budget and time boundary
- A public, safer location
- A natural endpoint

PlusOne uses AI where it improves the planning experience, but keeps the trust-critical decisions deterministic and human-reviewed.

---

## 3. Target user

**Primary user:** 22–27-year-old early-career professional who moved to a new city for their first job.

Typical context:

- New to Bengaluru, Hyderabad, Pune, or another metro
- Has disposable income but limited time
- Does not have a ready social circle
- Is tired of status-based dating profiles
- Wants something more intentional than endless swiping
- May be more comfortable starting with a plan than a cold “hey”

**Launch strategy:** one city, one cohort, one density threshold. Bengaluru is the demo market.

---

## 4. Feature map

| Area | Implemented |
|---|---|
| Authentication | Email/password, bcrypt hashes, HMAC-signed HttpOnly sessions |
| Profiles | Name, age, area, intent, bio, prompts, verification status, safety preferences |
| Discover | Plan feed, category filters, budget filters, search |
| Create Plan | Activity, venue, area, date/time, budget, public-place confirmation |
| AI Plan Copilot | Prompt → retrieval → LLM → structured plans → validation → fallback |
| Plans | Images by date type, host profile, safety defaults |
| Requests | Send note, accept/decline, conversation creation |
| Chat | Persisted messages, 3-second polling, plan context, safety coach |
| Safety gate | Verification, public venue, guardian, mutual confirmation |
| Guardian | Tokenized read-only safety page |
| Check-in | “I’m here” / “I’m safe” |
| Feedback | Private mutual “meet again?” |
| Same Page game | 10-card deck, shared-answer matches, plan ideas |
| Guess round | 5-question mutual guesses, reveal, plan ideas |
| Premium | Free safety; simulated Plus membership |
| Admin | Verification, reports, users, plan moderation, suspend/restore |
| Demo | One-click Aarav/Meera/Admin entry, database reset |
| Legal & safety | Safety centre, terms/privacy notes |
| AI visuals | Seven category images generated with AI |

---

## 5. User journeys

### 5.1 Core two-user flow

1. Aarav logs in.
2. He opens Meera’s pottery plan.
3. He sends a request with a short note.
4. Meera accepts.
5. A conversation opens with the plan pinned.
6. They chat to sort logistics.
7. Either person starts the safety gate.
8. Both confirm, add a guardian, and verify the public venue.
9. The date is locked.
10. Aarav checks in as “here” and then “safe.”
11. Both leave private feedback.
12. Admin can see reports, verification requests, and marketplace activity.

### 5.2 Same Page flow

1. User answers ten playful choice cards.
2. PlusOne compares their answers with other users in the same city.
3. The user sees shared signals—not a public compatibility score.
4. Three plan ideas are generated from the overlap.
5. The user can start a five-question guess round with a match.
6. Both users guess each other’s answers.
7. When both finish, the app reveals:
   - how many guesses each person got right
   - what they share
   - three date plans to publish

### 5.3 AI Plan Copilot flow

1. User opens `/app/plans/new`.
2. They describe a mood, budget, area, and activity.
3. The server validates the prompt.
4. The retrieval layer scores a curated Bengaluru catalogue.
5. An LLM generates three structured plans from the candidates.
6. The server validates venue, area, budget, category, and public-place rules.
7. The user can edit one of the plans and publish it.
8. If the model is unavailable, the app returns clearly labelled curated fallbacks.

---

## 6. System architecture

```text
┌────────────────────────────────────────────────────────────┐
│ Next.js App Router on Vercel                               │
│                                                            │
│  Public pages: / /login /signup /demo /safety /legal       │
│  Authenticated: /app /app/plans /app/play /app/chats ...   │
│  Admin: /admin                                             │
│                                                            │
│  Server Components → lib/queries.ts                        │
│  Route Handlers → auth, plans, requests, chat, safety, AI   │
└──────────────────────────┬─────────────────────────────────┘
                           │
         ┌─────────────────┼──────────────────┐
         │                 │                  │
         ▼                 ▼                  ▼
   Turso / libSQL    AI provider        Static assets
   users, plans,     Pollinations /     date images,
   chats, dates,     OpenAI / Groq      heart pattern,
   reports, game     + validation       icons
```

### Request lifecycle

- **Reads:** Next.js Server Components call async functions in `lib/queries.ts`.
- **Writes:** Route Handlers validate the session and request, then write to Turso.
- **AI:** `/api/ai/plan` authenticates the user, applies a rate limit, retrieves candidates, calls the AI provider, validates the result, and returns `AiPlanResponse`.
- **Realtime-ish chat:** The client polls the authenticated messages endpoint every 3 seconds.
- **Guardian:** A tokenized public page reads a limited date view without requiring login.

---

## 7. Technology stack

| Layer | Technology | Why |
|---|---|---|
| Framework | Next.js 15 App Router | Full-stack product in one deployable codebase |
| UI | React 19 + TypeScript | Interactive screens with type safety |
| Styling | Tailwind CSS 3.4 | Consistent responsive design system |
| Typography | Fraunces + Manrope | Editorial headings + modern interface text |
| Database | Turso / libSQL | SQLite-compatible, works across Vercel serverless instances |
| Auth | Custom HMAC session cookie + bcrypt | Transparent, no external auth dependency |
| Validation | Zod | Server-side request and AI output validation |
| AI provider | Pollinations by default; OpenAI/Groq optional | Working AI without a paid key; upgrade path |
| Chat | Persisted messages + 3-second polling | Simple and reliable on Vercel |
| Deployment | Vercel | Free hobby deployment |
| Local fallback | libSQL file database | Zero-config local demo |
| Testing | `npm run build`, API smoke tests, manual two-user flow | Fast validation |

---

## 8. Project structure

```text
plusone/
  app/
    page.tsx                 Landing page
    demo/page.tsx            Public demo entry + reset
    login/page.tsx           Split-screen login
    signup/page.tsx          Signup
    app/
      layout.tsx             Authenticated app shell
      page.tsx               Discover feed
      plans/new/page.tsx     Create plan + Plan Copilot
      plans/[id]/page.tsx    Plan detail
      requests/page.tsx      Incoming/outgoing requests
      chats/page.tsx         Conversation list
      chats/[id]/page.tsx    Conversation
      dates/page.tsx         Date list
      dates/[id]/page.tsx    Safety gate + check-in
      play/page.tsx          Same Page game
      play/[id]/page.tsx     Guess round
      profile/page.tsx       Profile
      premium/page.tsx       Membership
    admin/page.tsx           Trust desk
    guardian/[token]/page.tsx Public guardian view
    safety/page.tsx          Safety centre
    legal/page.tsx           Legal/privacy notes
    api/                     Auth, plans, requests, chat, AI, game, admin
  components/                Shared UI + client interactions
  lib/
    ai/                      Catalog, provider, Plan Copilot, types
    auth.ts                  Session authentication
    db.ts                    Turso/libSQL adapter + schema
    seed.ts                  Demo marketplace
    queries.ts               Read queries
    game.ts                  Game questions/plan logic
    game-queries.ts          Game match/session queries
    rate-limit.ts            Database-backed rate limits
    demo-reset.ts            Resets and reseeds demo
  public/
    date-types/              AI date imagery + SVG fallbacks
  deck-assets/               Screenshots for the walkthrough deck
  deliverables/              PPTX + PDF walkthrough
  data/                      Local libSQL database (ignored by git)
```

---

## 9. Data model

### `users`

Core identity and public profile data.

Includes: `id`, `email`, `password_hash`, `name`, `age`, `gender`, `interested_in`, `city`, `area`, `bio`, `prompts`, `intent`, `photo`, `verified`, `verification_status`, `role`, `premium`, `suspended`, `safety_prefs`, `created_at`.

### `plans`

Real-world date plans.

Includes: host, title, description, category, venue, area, city, start time, budget, group size, public flag, status.

### `requests`

A request to join a plan.

Includes: plan, requester, note, status (`pending`, `accepted`, `declined`), created time. A unique plan/requester pair prevents duplicate requests.

### `conversations`

Created when a host accepts a request.

Includes: plan, host, guest, created time. Unique per plan/guest.

### `messages`

Persisted chat messages.

Includes: conversation, sender, body, created time.

### `dates`

The safety plan for a confirmed date.

Includes: conversation, plan, host, guest, venue, time, host/guest confirmation, guardian name/contact, guardian token, safety-complete flag, check-in status, mutual feedback.

### `reports`

Human-review queue.

Includes: reporter, reported user, optional plan, reason, details, status.

### `game_answers`

Each user’s answers to the ten Same Page cards.

### `game_sessions`

A mutual guess round between two users.

### `game_guesses`

One row per guessed answer per user per session.

### `rate_limits`

Database-backed rate limiting keys.

### `app_meta`

Seed lock/status metadata. Prevents concurrent cold-start seed races.

---

## 10. Authentication and authorization

### Authentication

1. User signs up or logs in.
2. Password is hashed with **bcrypt** (10 rounds).
3. A session token is created:
   - payload: user ID + expiry
   - signature: HMAC-SHA256
4. Token is stored in an HttpOnly cookie named `plusone_session`.
5. Cookie attributes: `SameSite=Lax`, `Secure` when `COOKIE_SECURE=true`, 14-day expiry.
6. `getCurrentUser()` verifies the signature with `timingSafeEqual`, checks expiry, loads the user, and rejects suspended accounts.

### Authorization

- `/app/*` pages require a valid user session.
- `/admin` and `/api/admin/*` require an admin role.
- Plan requests require a different user, an open plan, and the same city.
- Accept/decline requires the host.
- Chat and messages require conversation membership.
- Date actions require host/guest membership.
- The safety gate is recomputed on the server.
- Admin APIs return JSON `401/403`, not redirects.
- The public guardian page only exposes a token-scoped read-only date view.

### Session limitations

The session is stateless. There is no server-side session revocation list; suspension is checked against the user row. Production should add a session table, CSRF tokens, email verification, password reset, MFA for admins, and stronger rate limiting.

---

## 11. AI Plan Copilot

### Purpose

Turn a vague request into safe, structured, real-world date plans.

### Pipeline

```text
User prompt
   ↓
Prompt validation
   ↓
Curated catalog retrieval
   ↓
Candidate shortlist
   ↓
LLM structured generation
   ↓
Schema + venue validation
   ↓
Fallback if invalid/unavailable
   ↓
Three plan cards
```

### Provider behavior

Default:

```text
Pollinations free OpenAI-compatible endpoint
```

Optional overrides:

```env
OPENAI_API_KEY=
GROQ_API_KEY=
AI_MODEL=
```

The provider layer chooses OpenAI, then Groq, then Pollinations.

### Retrieval

`lib/ai/catalog.ts` contains curated Bengaluru date ideas with:

- id
- title
- description
- category
- venue
- area
- budget
- duration
- tags
- safety notes

The retrieval logic scores candidates by budget, area, category, tags, and prompt terms. It returns up to six candidates to the model.

### Generation and validation

The model returns structured JSON with candidate IDs. The server does **not** trust the model’s venue, area, category, or budget. It copies those from the catalogue and validates:

- candidate ID exists
- venue exists
- plan is public
- budget fits the request where possible
- duration is reasonable
- output has up to three plans
- duplicates are removed

### Prompt safety

The app rejects obvious gibberish and unintelligible prompts with HTTP `422`. Examples:

- numeric strings
- keyboard mash
- strings with almost no letters
- prompts with no useful date-planning or general-language words

The UI clears old results when a new prompt is invalid.

### Fallback

If the provider:

- times out
- returns 402/rate limit
- returns invalid JSON
- returns no valid candidates

the API returns the curated fallback plans, clearly labelled **“Curated fallback.”** The product does not pretend they are AI-generated.

### Cost and limits

- Default provider: free Pollinations endpoint
- Route rate limit: 20 Plan Copilot requests per user per hour
- Fallback keeps the product usable when the free tier is rate-limited

### AI-generated imagery

Seven date-category images are stored in:

```text
public/date-types/
```

They were generated with an AI text-to-image workflow from category-specific editorial still-life prompts, cropped and optimized. Palette-matched SVG fallbacks are kept in the same folder.

### What AI does not do

- It does not match people.
- It does not decide who is safe.
- It does not send messages automatically.
- It does not invent venues.
- It does not replace the safety gate.
- It does not rank people by attractiveness, college, income, or status.

---

### 11.1 Python AI service and evaluation

A standalone FastAPI service lives in `ai-service/`.

```text
ai-service/
  main.py
  recommendation.py
  safety.py
  safety_data.py
  catalog.py
  evals/
    plan_queries.json
    run_evals.py
    latest_results.json
```

**Recommendation pipeline**

- BM25 lexical retrieval
- BGE-small dense embeddings
- Reciprocal Rank Fusion
- Cross-encoder reranking (`ms-marco-MiniLM-L-6-v2`)
- Category preference boost from feedback events
- LLM plan generation
- Server-side venue/budget validation

**Preference memory**

Next.js records preference events in `preference_events` when a user:

- selects an AI-generated plan
- creates a plan
- requests a plan
- leaves positive/negative date feedback

The AI route aggregates recent positive categories and sends them to the Python service. Negative feedback is subtracted when building the preference profile.

**Safety classifier**

- TF-IDF + logistic regression baseline trained on synthetic examples
- Contextual signals: account age, verification, report count
- Rule layer for OTP, payment, address, off-platform, coercion, and harassment patterns
- Explainable output: label, severity, risk score, evidence, suggested action
- Human review remains required for high-risk cases

**AI Quality Console**

Admin route:

```text
/admin/ai
```

It reads `ai-service/evals/latest_results.json` and displays:

- Hybrid vs BM25 Hit@3/MRR
- Safety precision/recall/F1
- Per-label safety metrics
- Venue validity and budget adherence
- Retrieval latency

Run evaluation:

```bash
cd ai-service
python3 evals/run_evals.py
```

**Current evaluation results**

- Hybrid Hit@3: 100%
- BM25-only Hit@3: 90.48%
- Hybrid MRR: 1.0
- Safety precision: 91.47%
- Safety recall: 86.79%
- Safety F1: 87.04%
- Retrieval latency: 347 ms

These are synthetic, demo-scale results—not a production safety claim.

**Local AI service**

```bash
cd ai-service
python3 -m pip install -r requirements.txt
uvicorn main:app --host 127.0.0.1 --port 8000
```

Set in `.env.local`:

```env
AI_SERVICE_URL=http://127.0.0.1:8000
AI_SERVICE_TOKEN=
```

The Next.js app falls back to the TypeScript Plan Copilot and keyword safety coach if the service is unavailable.

---

## 12. Same Page game

### Deck

Ten card prompts:

- Perfect Sunday
- Comfort movie
- Game night
- First-date format
- Food
- Texting style
- Plan style
- Crowd energy
- First-date energy
- Green flags

### Shared-answer matching

The app compares answers and shows only shared signals. It does not show a public personality score.

### Plan ideas

`lib/game.ts` maps shared signals to three public plans:

- bookstore + chai
- filter coffee crawl
- board games + pizza
- Lalbagh walk + breakfast
- comedy open mic
- food walk
- arcade + street food

### Guess round

- A user starts a session with a Same Page match.
- Both users guess five answers.
- Guesses remain private until both have played.
- The reveal shows each person’s correct count, shared signals, and plan ideas.
- Plan ideas prefill the existing create-plan form.

The game is deterministic and explainable. AI may later help generate plan copy, but should not decide compatibility.

---

## 13. Safety and trust

### Safety gate

Required before confirming a first date:

1. Both profiles verified.
2. Public venue only.
3. Guardian name and contact present.
4. Host and guest both confirmed.

The server recomputes `safety_complete` after each action. The UI cannot simply toggle it.

### Guardian

A guardian receives a tokenized link:

```text
/guardian/{token}
```

It shows:

- Plan title
- Public venue
- Date/time
- First names
- Verification badges
- Safety-gate status
- Check-in status

It does not expose live location tracking, phone numbers, or the other person’s private data.

### Check-in

The date card supports:

- “I’m here”
- “I’m safe”

Check-in is only allowed after safety-gate completion.

### Reports and suspension

- Reports are stored and surfaced in admin.
- Admin can mark reports resolved.
- Admin can suspend/restore accounts.
- Suspended accounts cannot log in and cannot use existing sessions.

### Product claims

The product says:

- “ID verified,” not “background checked.”
- “Safety-designed,” not “guaranteed safe.”
- “Human review,” not “AI decides who is dangerous.”

---

## 14. Admin trust desk

Route: `/admin`

Capabilities:

- View marketplace stats
- Review pending verification
- Verify or unverify a user
- Review and resolve reports
- Suspend/restore accounts
- Inspect plans and request counts

The admin UI is role-gated and uses server-side admin checks.

---

## 15. Design system

### Modern Romantic palette

| Token | Hex | Usage |
|---|---|---|
| Deep Wine | `#24121C` | Dark sections, primary navigation, premium cards |
| Warm Ivory | `#F8F1E7` | Main backgrounds |
| Berry Pink | `#C43D68` | Primary actions, active states, accents |
| Soft Blush | `#E8B9C5` | Decorative hearts, secondary accents |
| Muted Sand | `#D9CBB9` | Borders, warm secondary surfaces |
| Pure White | `#FFFFFF` | Cards and inputs |
| Sage Green | `#71816A` | Verified/complete states |

### Typography

- **Fraunces** for display and editorial headings
- **Manrope** for body, navigation, labels, buttons, and forms

### Components

- Rounded cards with soft shadows
- Berry primary buttons
- Deep-wine secondary actions
- White/transparent tertiary actions
- Sand borders
- Consistent focus rings
- Sage verification badges
- Subtle heart pattern in the background
- Responsive mobile navigation

### Motion

- Gentle hover elevation on cards
- Button translate and shadow transitions
- Pulse/loading states in AI surfaces
- Subtle rise animation on page sections
- No aggressive or distracting animation

---

## 16. Local development

Requirements:

- Node.js 22+
- npm

Install and run:

```bash
cd /Users/ayushikashyap07/Documents/plusone
npm install
npm run dev
```

Open:

```text
http://localhost:3000
```

The app creates `data/plusone.db` automatically and seeds demo data on the first request.

Reset local data:

```bash
# Stop the dev server first
npm run db:reset
npm run dev
```

Build:

```bash
npm run build
npm start
```

---

## 17. Environment variables

Copy the template:

```bash
cp .env.example .env.local
```

### Required for a Vercel deployment

```env
AUTH_SECRET=<long-random-string>
COOKIE_SECURE=true
DEMO_MODE=true
NEXT_PUBLIC_APP_URL=https://your-project.vercel.app
TURSO_DATABASE_URL=libsql://...
TURSO_AUTH_TOKEN=...
```

### Optional AI provider

```env
OPENAI_API_KEY=
GROQ_API_KEY=
AI_MODEL=
```

If these are empty, Plan Copilot uses the free Pollinations endpoint.

### Notes

- `AUTH_SECRET` must be a secure random string in production.
- `COOKIE_SECURE=true` on HTTPS.
- `DEMO_MODE=true` enables `/demo` resets and one-click demo entry.
- `DEMO_MODE=false` disables those shortcuts. Seeded password accounts still work.
- Never commit `.env` or `.env.local`.
- `TURSO_AUTH_TOKEN` is a secret.

Generate a secret:

```bash
openssl rand -base64 32
```

---

## 18. Vercel deployment

### 1. Create Turso database

1. Create a free Turso account.
2. Create a database named `plusone`.
3. Copy the database URL.
4. Create an auth token.

### 2. Import repository

1. Go to Vercel → New Project.
2. Import `ayushikashyap1207/plusone`.
3. Framework preset: Next.js.

### 3. Add environment variables

Add to Production, Preview, and Development:

```env
AUTH_SECRET=...
COOKIE_SECURE=true
DEMO_MODE=true
NEXT_PUBLIC_APP_URL=https://your-project.vercel.app
TURSO_DATABASE_URL=...
TURSO_AUTH_TOKEN=...
```

### 4. Deploy

Click deploy. The schema and seed data are created on the first request.

### 5. Set the final URL

After deploy, update:

```env
NEXT_PUBLIC_APP_URL=https://your-actual-vercel-url.vercel.app
```

Then redeploy.

### 6. Verify

```text
https://your-project.vercel.app/api/health
```

Expected:

```json
{
  "ok": true,
  "database": "turso",
  "chat": "polling"
}
```

### Do not use Vercel with local SQLite

Vercel Functions do not provide a persistent local filesystem. The local libSQL file is for development only. Turso is required for production persistence.

---

## 19. Public demo mode

Demo route:

```text
/demo
```

When `DEMO_MODE=true`:

- Anyone can start as Aarav, Meera, or Admin.
- Starting a role resets the shared demo database to a clean state.
- The header shows a demo account switcher.
- The login page shows one-click demo buttons.

Demo accounts:

| Role | Email | Password |
|---|---|---|
| Aarav | `aarav@demo.com` | `demo1234` |
| Meera | `meera@demo.com` | `demo1234` |
| Admin | `admin@demo.com` | `demo1234` |

### Demo reset

`POST /api/demo/reset`:

- Only works when demo mode is enabled.
- Resets demo data and reseeds it.
- Logs the visitor into Aarav, Meera, or Admin.

**Warning:** reset affects the shared database for every visitor. Use this for evaluation, not production.

---

## 20. API reference

### Authentication

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/signup` | Create an account and session |
| POST | `/api/auth/login` | Email/password login |
| POST | `/api/auth/demo` | Passwordless demo login |
| POST | `/api/auth/logout` | Clear session |
| POST | `/api/demo/reset` | Reset and reseed demo data |

### Plans and requests

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/plans` | Create a plan |
| POST | `/api/plans/[id]/request` | Request to join |
| POST | `/api/requests/[id]/respond` | Host accepts/declines |

### Chat

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/conversations/[id]/messages` | Fetch messages |
| POST | `/api/conversations/[id]/messages` | Send a message |

### Dates and safety

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/dates` | Create a safety-gated date |
| POST | `/api/dates/[id]` | Confirm, add guardian, check in, feedback |
| POST | `/api/reports` | Report a user/plan |

### Same Page

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/game/answers` | Save game deck answers |
| POST | `/api/game/sessions` | Start a guess round |
| POST | `/api/game/sessions/[id]/guess` | Submit guesses |

### AI

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/ai/plan` | Generate validated plan ideas |

### Admin

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/admin/verify` | Verify/unverify a user |
| POST | `/api/admin/reports` | Resolve/reopen a report |
| POST | `/api/admin/suspend` | Suspend/restore a user |

### Health

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Database/provider health |

---

## 21. Verification and testing

### Build

```bash
npm run build
```

### Health

```bash
curl http://localhost:3000/api/health
```

### Manual demo test

1. Open `/demo`.
2. Enter as Aarav.
3. Open Meera’s pottery plan.
4. Send a request.
5. Switch to Meera.
6. Accept.
7. Chat.
8. Open safety gate.
9. Add guardian.
10. Switch to Aarav, confirm, and check in.
11. Open admin as Admin.

### AI test

Valid prompt:

```text
Something creative and low pressure near Indiranagar under ₹500
```

Invalid prompt:

```text
93i489834785983745983475983475
```

Expected invalid response: HTTP `422` with a clarification message.

### Demo reset test

```text
POST /api/demo/reset
```

Expected reset state:

- 10 demo users
- 10 plans
- 3 requests
- 1 seeded conversation
- 1 seeded date
- 1 seeded game session
- 0 game guesses
- Meera’s pottery plan open

---

## 22. Known limitations

This is a working demo, not a production dating platform.

- ID verification is a simulated/manual workflow.
- Plus payment is simulated.
- Chat uses 3-second polling, not WebSockets.
- The Python safety classifier is trained on synthetic examples and is a baseline. The UI keeps a keyword fallback when the AI service is unavailable.
- No real guardian emails are sent.
- No block-list table yet.
- No admin audit log yet.
- No automated end-to-end browser test suite yet.
- Demo reset is shared by all visitors.
- Session revocation is limited to suspension.
- No real user verification vendor, payments, or incident-response team.
- Profile photos are not uploaded in the demo.
- AI Plan Copilot depends on a free external LLM provider; the TypeScript fallback keeps it usable.
- The Python AI service runs separately from Vercel and requires a persistent Python host for production.

---

## 23. Roadmap

### AI engineering

- Move Plan Copilot into a Python FastAPI AI service.
- Add a safety classifier with precision/recall evaluation.
- Add an AI Quality Console:
  - plan validity
  - hallucinated venue rate
  - budget adherence
  - safety precision/recall
  - p95 latency
  - fallback rate
  - cost per plan
- Add Hinglish onboarding and voice input.
- Add explainable matching reasons.
- Add prompt versioning, traces, and error analysis.

### Trust and safety

- Real ID verification vendor.
- Blocked-user/device ban system.
- Guardian email/SMS invitations.
- Scheduled check-in reminders and escalation.
- Admin audit logs and 2FA.
- Human moderation SLAs.
- Safety advisory board.

### Product and business

- Real payments and venue partnerships.
- Group plans and group first dates.
- Venue booking and check-in QR.
- City launch waitlists and ambassador tools.
- PWA installability and push notifications.
- Corporate new-city membership, opt-in only.

---

## 24. Submission checklist

- [x] Public GitHub repository
- [x] Working local app
- [x] Product walkthrough PPTX
- [x] PDF version of deck
- [x] Demo accounts
- [x] Demo reset
- [x] AI Plan Copilot
- [x] Safety gate
- [x] Admin trust desk
- [x] Mobile responsive views
- [x] README setup instructions
- [x] Architecture and limitations documented
- [ ] Public Vercel URL (requires deployment)
- [ ] Vercel environment variables (requires accounts)

---

## 25. Troubleshooting

### `/api/health` returns 503

- Check `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`.
- Confirm the Turso database is running.
- Confirm the token belongs to that database.
- Redeploy after changing env variables.

### `/demo` says demo mode is disabled

Set:

```env
DEMO_MODE=true
```

and redeploy.

### Login works locally but not on HTTPS

Set:

```env
COOKIE_SECURE=true
```

If testing over HTTP locally, use `COOKIE_SECURE=false`.

### AI returns “Curated fallback”

The free AI provider may be rate-limited or unavailable. The product is intentionally falling back. Add `OPENAI_API_KEY` or `GROQ_API_KEY` for a better provider, or retry later.

### AI rejects a prompt

The prompt guard rejected it as unintelligible. Use a mood, activity, area, or budget:

```text
“Quiet bookstore date near Church Street under ₹300.”
```

### Demo data looks changed

Open `/demo` and click **Reset demo to starting point**.

### Fonts look wrong

Ensure the build is running on Node 22+. Fonts are loaded through `next/font`.

### Vercel build fails

- Confirm the repository root is the project root.
- Confirm `npm run build` passes locally.
- Confirm all Vercel env variables exist.
- Check the Vercel function logs.

---

## Assets and links

- **Repository:** https://github.com/ayushikashyap1207/plusone
- **Walkthrough PPTX:** `deliverables/PlusOne-Product-Walkthrough.pptx`
- **Walkthrough PDF:** `deliverables/PlusOne-Product-Walkthrough.pdf`
- **Screenshots:** `deck-assets/`
- **Date imagery:** `public/date-types/`
- **Local app:** http://localhost:3000
- **Public demo route:** http://localhost:3000/demo

---

**PlusOne — Romance without clichés. Technology without complexity. Safety without compromise.**
