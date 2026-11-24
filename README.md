# PlusOne

**Don’t swipe. Do something.**

PlusOne is a plan-first dating app for early-career people building a life in a new city. Instead of browsing an endless stack of faces, you find a real plan—pottery, a food walk, a comedy open mic—and meet the person through the activity. Before any first date, both people pass a safety gate.

This repository is a working product demo built around one complete two-user loop:

> sign up → create/browse a plan → request → accept → chat → safety gate → confirmed date → check-in → feedback → admin review

## What is implemented

- Email/password auth with signed session cookies
- Seeded demo accounts and one-click demo login
- Profiles, images as deterministic gradient avatars, three profile prompts
- Plan feed with category, budget, and search filters
- Create plan with a curated **Plan Copilot v0** idea picker
- Requests: send, accept, decline, expiry state, matched conversation
- Realtime-ish chat using polling (3 seconds) with persisted messages
- Chat safety coach that flags OTP/money/address/phone-number language
- **Safety gate** enforced on the server:
  - Both people ID-verified
  - Public venue
  - Guardian added
  - Mutual confirmation
- Guardian share page (read-only, tokenized, no login)
- Check-in: “I’m here” / “I’m safe”
- Private post-date feedback: “meet again” / “not for me”
- Admin trust desk: verification queue, reports, user table, plan moderation
- Simulated Plus membership (no real charges)
- Safety centre, legal/privacy notes, responsive mobile navigation
- SQLite database with automatic schema creation and seed data

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Aarav — new to Bengaluru | `aarav@demo.com` | `demo1234` |
| Meera — host with a plan | `meera@demo.com` | `demo1234` |
| Admin — trust desk | `admin@demo.com` | `demo1234` |

The login page also has one-click demo buttons. The header has a **Switch to…** demo account selector.

### Recommended 3-minute walkthrough

1. Log in as **Aarav**.
2. Open **Make something lopsided at a pottery class**.
3. Send a request with a note.
4. Switch to **Meera** and accept the request.
5. Chat opens. Send a message. Try a message containing “OTP” to see the safety coach.
6. Click **Start safety gate**.
7. As Meera, confirm, add a guardian, and copy the guardian link.
8. Switch to **Aarav** and confirm. The gate reaches 4/4.
9. Check in with **I’m safe**; leave private feedback.
10. Switch to **Admin** and open `/admin` to see verification, reports, and plan moderation.

The seeded account `naina@demo.com` is pending verification. `dev@demo.com` is unverified. No demo account is suspended initially; the admin trust desk can suspend or restore an account.

## Run locally

Requirements: **Node.js 22+**.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The database is created automatically at `data/plusone.db` and seeded on the first request. To reset the demo:

```bash
# Stop the dev server first, then:
npm run db:reset
npm run dev
```

Optional environment file:

```bash
cp .env.example .env.local
```

`AUTH_SECRET` should be a long random string in production. `DEMO_MODE=false` hides demo login and the demo switcher. Set `COOKIE_SECURE=true` when the app is served over HTTPS; keep it `false` for `http://localhost`.

## Architecture

```text
Next.js App Router (mobile-first PWA)
  ├── Server Components read SQLite through lib/queries.ts
  ├── Route Handlers for auth, plans, requests, chat, safety, admin
  ├── lib/auth.ts — HMAC-signed cookie sessions
  ├── lib/db.ts — schema bootstrap + seed
  └── data/plusone.db — local SQLite database
```

- **Framework:** Next.js 15, React 19, TypeScript
- **UI:** Tailwind CSS with custom design tokens
- **Database:** SQLite via `better-sqlite3`
- **Auth:** bcrypt password hashes + signed HttpOnly cookie
- **Chat:** persisted messages + 3-second polling. A production build would use WebSockets or Supabase Realtime.
- **Deployment:** designed for a single Node.js container with a persistent disk. SQLite is intentionally chosen for a zero-configuration demo.

### Key tables

`users`, `plans`, `requests`, `conversations`, `messages`, `dates`, `reports`

The safety gate is re-computed server-side in `app/api/dates/[id]/route.ts`; the UI cannot simply toggle a “complete” flag.

## Product decisions

- **Plan-first, not profile-first.** The plan is the icebreaker and the filter.
- **No blind meets.** The plan is a reason to meet, not a reason to skip verification.
- **No endless chat.** Chat exists to coordinate a real date, then gets a natural endpoint.
- **Safety is free.** Plus buys convenience, not access to a safety checklist.
- **One city first.** The demo is Bengaluru-first. Density matters more than national coverage.
- **No payments between users.** A payment should never look like paying for a date.
- **Verification ≠ background check.** The copy says what the badge means and does not mean.

## Limitations (intentional for the demo)

- SQLite is local; a multi-instance deployment needs Postgres/Supabase/Neon.
- Verification and payments are simulated. No real ID vendor or Razorpay integration is wired.
- Chat is polling, not true realtime.
- No email or SMS is sent. Guardian links are local, tokenized pages.
- Plan Copilot v0 is curated; it does not call an LLM and has no external API dependency.
- No block table yet; reporting is functional, blocking is a next step.
- No production-grade moderation, rate limiting, or incident response. Those are launch requirements, not demo requirements.

## Deploying

### Option A — single container with a persistent disk

A `Dockerfile` is included. Deploy to a platform that supports a persistent volume, mount it at `/app/data`, and set:

```env
AUTH_SECRET=<long-random-string>
DEMO_MODE=true
COOKIE_SECURE=true
NODE_ENV=production
```

Then run `npm run build` and `npm start`. This keeps the SQLite demo data across restarts.

### Option B — production database

Swap `lib/db.ts` for a Postgres client (Neon/Supabase), migrate the schema, and keep the same query layer. This is the path for a real launch.

## Repository layout

```text
app/                 routes and API handlers
  app/               authenticated product
  admin/             trust desk
  guardian/[token]/  public guardian view
components/          UI and client interactions
lib/                 db, seed, auth, queries, types, utils
data/                local SQLite database (ignored by git)
public/              icon
```

## Submission notes

- Test accounts are listed above.
- The live URL is the running Next.js app.
- Source code: this repository.
- Demo data is fictional. No real identity documents, payments, emails, or meetings are used.
- The product is not a safety guarantee. See `/safety` and `/legal`.

## Next steps

1. Move to Postgres and realtime chat.
2. Add verified ID review with a real vendor and delete documents after review.
3. Add block lists, device bans, and a moderation playbook.
4. Add email/SMS guardian invites and scheduled check-in reminders.
5. Add a production Plan Copilot with a constrained LLM + curated venue retrieval, and an evaluation dashboard.
6. Launch one city with 1,000 verified users, 100 founding hosts, and 10 venue partners.
