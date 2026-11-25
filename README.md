# PlusOne

**Don’t swipe. Do something.**

PlusOne is a plan-first dating app for early-career people building a life in a new city. Instead of an endless stack of profiles, users find a real plan—pottery, a food walk, a comedy open mic—and meet through the activity. Before any first date, both people pass a safety gate.

The core loop is a real two-user flow:

> sign up → create/browse a plan → request → accept → chat → safety gate → confirmed date → check-in → feedback → admin review

This version is prepared for a **Vercel + Turso + Pusher + Resend** deployment. It keeps a local SQLite fallback so the demo runs with zero setup.

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Aarav — new to Bengaluru | `aarav@demo.com` | `demo1234` |
| Meera — host with a plan | `meera@demo.com` | `demo1234` |
| Admin — trust desk | `admin@demo.com` | `demo1234` |

The login page has one-click demo buttons when `DEMO_MODE=true`. The header also has a demo account switcher.

For a public deployment, set `DEMO_MODE=false` so the one-click admin shortcut is disabled. The seeded password accounts still work.

## What is implemented

- Email/password auth, bcrypt hashes, signed HttpOnly sessions
- Profiles with verification status
- Plan feed, filters, create-plan flow
- Plan Copilot v0: curated plan idea prompts
- Requests: send, accept, decline, matched conversation
- **Realtime chat** with Pusher Channels and automatic polling fallback
- Chat safety coach for OTP/money/address/phone-number language
- **Guardian email invitations** through Resend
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
- GitHub Actions build check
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

Without Pusher or Resend keys:

- Chat falls back to 3-second polling.
- Guardian emails are logged to the server console with the share link.
- The app remains fully usable locally.

## Deploy on Vercel

Vercel Functions do not provide a persistent local filesystem. For production, use **Turso** (libSQL) for the database, **Pusher Channels** for realtime, and **Resend** for email.

### 1. Create a Turso database

Install the Turso CLI and sign in, then:

```bash
turso db create plusone
turso db show plusone --url
turso db tokens create plusone
```

Set:

```env
TURSO_DATABASE_URL=libsql://...
TURSO_AUTH_TOKEN=...
```

The schema and demo data are created automatically on the first request. The seed is protected by a database-level lock for concurrent cold starts.

### 2. Create a Pusher Channels app

Create a free Pusher Channels app and choose a cluster. Set:

```env
PUSHER_APP_ID=...
PUSHER_KEY=...
PUSHER_SECRET=...
PUSHER_CLUSTER=ap2
NEXT_PUBLIC_PUSHER_KEY=...
NEXT_PUBLIC_PUSHER_CLUSTER=ap2
```

The server publishes new messages to:

```text
private-conversation-{conversationId}
```

`/api/pusher/auth` verifies that the logged-in user is a participant before authorizing a private channel. If Pusher is not configured, the chat UI falls back to polling.

### 3. Create a Resend key

Create a Resend account, verify a sending domain (or use the onboarding address for testing), and set:

```env
RESEND_API_KEY=re_...
EMAIL_FROM=PlusOne <hello@yourdomain.com>
```

Guardian emails are sent:

- When a guardian email is added to a safety plan
- When someone checks in as “arrived” or “safe”

If `RESEND_API_KEY` is missing, the email is skipped and the link is written to the server log.

### 4. Set the remaining Vercel environment variables

```env
AUTH_SECRET=<long-random-string>
COOKIE_SECURE=true
DEMO_MODE=false
NEXT_PUBLIC_APP_URL=https://your-project.vercel.app
```

- `AUTH_SECRET` must be long and random. Never use the local fallback in production.
- `COOKIE_SECURE=true` is required for HTTPS.
- `DEMO_MODE=false` disables the demo admin bypass. Use the seeded credentials for evaluation.
- `NEXT_PUBLIC_APP_URL` is used in guardian emails and share links.

### 5. Import and deploy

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
  "realtime": true,
  "email": true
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
| `PUSHER_APP_ID` | Optional | Pusher server app ID |
| `PUSHER_KEY` | Optional | Pusher server key |
| `PUSHER_SECRET` | Optional | Pusher server secret |
| `PUSHER_CLUSTER` | Optional | Pusher cluster |
| `NEXT_PUBLIC_PUSHER_KEY` | Optional | Pusher browser key |
| `NEXT_PUBLIC_PUSHER_CLUSTER` | Optional | Pusher browser cluster |
| `RESEND_API_KEY` | Optional | Guardian email delivery |
| `EMAIL_FROM` | Optional | Verified Resend sender |

## Architecture

```text
Next.js App Router on Vercel
  ├── Server Components → lib/queries.ts → libSQL/Turso
  ├── Route Handlers → auth, plans, requests, chat, safety, admin
  ├── Pusher Channels → private realtime chat
  ├── Resend → guardian email
  └── Local fallback → data/plusone.db via libSQL file mode
```

### Why this stack

- **Next.js** keeps the product, API, auth, and landing page in one deployable app.
- **libSQL/Turso** keeps the SQLite developer experience but works across Vercel serverless instances.
- **Pusher Channels** provides realtime without running a custom WebSocket server.
- **Resend** provides transactional email without adding an email service.
- **Zod** validates every request boundary.
- **bcrypt** protects passwords.
- **Signed HttpOnly cookies** keep the session stateless and server-verified.

### Authorization

Authentication is a signed session cookie. Authorization is checked on every server route:

- `/app` requires a session.
- `/admin` and `/api/admin/*` require the admin role.
- Chat and Pusher channel auth require conversation membership.
- Date actions require host/guest membership.
- Plan requests are city-scoped, cannot target your own plan, and are rate-limited.
- The safety gate is recomputed server-side; the client cannot toggle it directly.
- Admin APIs return `401`/`403` JSON, not redirects.

See `lib/auth.ts`, `lib/queries.ts`, and the route handlers under `app/api/`.

## Project layout

```text
app/                 pages, API routes, guardian view, admin
components/          UI and client interactions
lib/                 db, seed, auth, queries, rate limits, Pusher, email
data/                local libSQL database (ignored by git)
public/              icon
.github/workflows/   CI build
Dockerfile           optional container deployment
```

## Current limitations

- ID verification and Plus payments are simulated.
- Guardian emails require a verified Resend sender/domain.
- No scheduled check-in reminder cron yet; emails are sent on guardian save and check-in.
- Chat falls back to polling if Pusher is not configured.
- No block-list table yet.
- No real admin audit log yet.
- No end-to-end browser test suite yet.
- Demo accounts use shared passwords. Disable demo mode and rotate credentials before any real launch.

## Next steps

1. Add block lists, device bans, and admin audit logs.
2. Add scheduled check-in reminders and escalation.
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
