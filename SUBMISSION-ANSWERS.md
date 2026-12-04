# PlusOne — Submission Answers

Ready-to-paste answers for the brief. Keep the honest labels: the eLitmus integration is a proposal, and the AI evaluation is demo-scale.

---

## 1. What problem are you solving?

Dating apps optimise for matching, not for the part that actually causes anxiety: deciding what to do, where to meet, how much it costs, whether the place is public, and how to leave if the conversation turns unsafe.

PlusOne flips the order. Users start with a real plan — a public venue, a specific time, a budget, and an activity worth leaving home for — and meet through the plan. The product is built for early-career people who have just moved to a new city and do not want another swipe feed.

**One line:** the date is the product; AI is the planning layer.

---

## 2. Who is the target user?

22–30 year olds in their first or second job, living in a new city, with a small local network. They are on a phone, budget-conscious, and would rather do something than trade another “hey.”

The first launch city is **Bengaluru**, because density matters. A feed with 30 real plans is a product; a feed with 3 is a dead room.

---

## 3. What is different?

| Typical dating app | PlusOne |
|---|---|
| Start with a face | Start with a plan |
| Chat until someone suggests dinner | The plan is the icebreaker |
| Safety is a settings page | Safety gate before the first date |
| Endless matching | A small, intentional request |
| AI is a chatbot or a gimmick | AI reduces plan-creation friction |
| Verification is a photo badge | pH-verified record + ID check + public venue + guardian + mutual confirmation |

The product loop is:

**Discover a plan → request to join → chat → pass the safety gate → meet → check in → private feedback**

---

## 4. How would you use the eLitmus asset?

The eLitmus base is the unfair advantage. It is a warm, city-segmented audience of early-career candidates, not a cold paid-social audience.

1. **pH-verified badge.** A verified test/education record is a stronger identity signal than a self-reported job title or an unverified photo. It gives the trust layer something real to stand on.
2. **Cohort matching.** Same batch, same city, same career stage. PlusOne can introduce people who are already navigating the same transition.
3. **Zero-CAC launch.** Email and WhatsApp to the existing base, city by city, instead of buying installs.
4. **Revenue share.** Position PlusOne as a paid service for the existing base and share subscription revenue with eLitmus.

This is a partnership proposal, not a claim that eLitmus has endorsed the product. The demo labels the pH badge as a demo verification signal.

---

## 5. How will you get users? (cold start)

A plan app dies if a city has three plans. The launch playbook is deliberately narrow:

- **Seed 30–50 plans before launch** from the curated venue catalogue. A visitor should never see an empty room.
- **Recruit hosts, not just users.** The first 100 hosts get a verified badge and a featured slot.
- **Launch one cohort at a time.** City + graduation year + career stage. Density beats breadth.
- **Make the first plan easy to join.** One request, one note, one accepted yes.
- **Measure dates completed**, not time in app or matches.

**Growth loop:** a host invites a friend to join the plan. The name is the mechanic: PlusOne. Referrals give both people a boosted plan slot after their first completed date.

**First funnel:** eLitmus mail/WhatsApp → sign up + pH verify → join or host a plan → pass the safety gate → date completed → feedback.

**Metrics to watch:** plans created/week, request-to-meet conversion, safety-gate completion, check-in rate, 30-day retention, dates completed.

---

## 6. How will you make money?

Never charge for safety. Charge for convenience and distribution.

| Stream | How it works | Why it fits |
|---|---|---|
| **Venue partnerships** | Cafés, studios, and activity venues pay for a featured plan slot or a per-completed-date fee | Users are not charged to meet; incentives align with real dates |
| **PlusOne Plus** | ₹149/month for more requests, priority on nearly full plans, and extra plan ideas | Cheap for ₹-sensitive early-career users; safety stays free |
| **Sponsored plans** | Brands host workshops, trails, or tastings that fit the catalogue | Higher margin than display ads; native to the product |
| **eLitmus revenue share** | Paid service for the existing candidate base | The brief’s actual distribution and revenue goal |

**Illustrative unit economics** (planning assumptions, not a forecast):

| Line | Assumption |
|---|---|
| CAC | ≈ ₹0 via the eLitmus base; ₹150–₹300 if paid social is used |
| Plus conversion | 8% of monthly active users at ₹149/month |
| Blended revenue / MAU | ≈ ₹12/month from subscription |
| Venue revenue | ₹20–₹50 per completed date, or a featured-slot fee |
| Gross margin | ≈ 85% digital, ≈ 60% venue |
| Break-even sketch | 1,000 MAU + 2 venue partners + 100 completed dates ≈ ₹18,900/month before team costs |

The demo currently simulates Plus activation. A real launch would use Razorpay test/live mode with server-side signature verification, GST invoices, and a refund policy.

---

## 7. What are the legal implications?

A visible **Trust, Privacy & Legal** page covers the intended boundaries. These are design assumptions, to be validated with counsel — not legal advice.

| Area | Position |
|---|---|
| **18+** | Age declaration at signup, server rejects under-18, stronger assurance for hosts |
| **DPDP Act 2023** | Notice, consent, purpose limitation, minimisation, retention limits, deletion on request, breach response, grievance route |
| **IT Rules / intermediary** | Terms, community guidelines, grievance officer, report/block, notice-and-takedown, appeals, evidence preservation |
| **Verification** | Do not store Aadhaar; use a verification provider or pH Test ID / email / phone. ID documents are private and deleted after review |
| **Guardian** | Ask the guardian for consent; explain the limited data they see; allow the link to be revoked |
| **Payments** | Razorpay, GST, invoices, refund policy, no user-to-user payments |
| **Safety claims** | Say “reduces risk,” never “makes dating safe” |
| **AI** | The classifier is a synthetic, demo-scale baseline; high-risk signals go to human review |

---

## 8. How does the AI work, and why is it defensible?

The Copilot reduces plan-creation friction, which is the supply bottleneck. If a host cannot think of a plan, the feed does not grow.

**Pipeline:** BM25 lexical retrieval + BGE-small dense embeddings + Reciprocal Rank Fusion + cross-encoder reranking + preference memory + LLM generation + venue/budget/schema validation.

The model may only use candidate IDs from the curated catalogue. It cannot invent a venue or publish a plan. If the AI service is down, the TypeScript Copilot and manual plan creation keep working. The safety gate is deterministic and unaffected.

**Current evaluation (synthetic, demo-scale):**

- Hybrid retrieval Hit@3: **100%**
- BM25-only Hit@3: **90.48%**
- Hybrid MRR: **1.0**
- Safety precision: **91.47%**
- Safety recall: **86.79%**
- Safety F1: **87.04%**
- Retrieval latency: **347 ms**

**Be explicit about recall:** 86.79% means the classifier misses some risky content. The deterministic gate and human review are not optional. These numbers are not a production safety claim.

---

## 9. Why did you build it this way? (decision log)

| Decision | Alternative rejected | Reasoning |
|---|---|---|
| Plan-first, not profile-first | Swipe feed | Intent is visible before the first message |
| Guardian at the gate, not at signup | Guardian required at registration | Ask when the user has a reason to meet; don’t add friction before value |
| Curated venues only | Free-text locations | Controls risk and creates a venue partnership surface |
| Server-enforced safety gate | Client-side checklist | A client check can be bypassed |
| One city first | National launch | Density beats breadth |
| AI as a bounded service | AI in every surface | Planning is the bottleneck; trust decisions stay deterministic |
| Python AI service + TS fallback | All AI in Next.js | Model loading stays out of the request path; the product fails gracefully |
| Polling chat, copy-only guardian | Pusher / Resend | No paid or account-bound dependencies for the demo |

---

## 10. What is working today?

- Resettable public demo with Aarav, Meera, and Admin
- Auth, discover feed, plan creation, requests, chat
- Server-enforced safety gate, guardian link, check-in, feedback
- Same Page game and admin trust desk
- AI Plan Copilot with hybrid retrieval and fallback
- AI safety classifier and `/admin/ai` quality console
- pH-verified badge in the demo UI
- Business case page covering acquisition, revenue, unit economics, legal, and the decision log

**Demo:** `https://plusone-taupe-seven.vercel.app/demo`  
**Local demo:** `http://localhost:3000/demo`  
**Accounts:** `aarav@demo.com`, `meera@demo.com`, `admin@demo.com` — password `demo1234`

---

## 11. Third-party and open-source disclosure

**Application:** Next.js 15, React 19, TypeScript, Tailwind CSS, lucide-react, Zod, bcryptjs, `@libsql/client` + Turso/libSQL, Fraunces and Manrope (SIL Open Font License).

**AI service:** FastAPI, Uvicorn, NumPy, scikit-learn, rank-bm25, Sentence-Transformers, PyTorch. Models: `BAAI/bge-small-en-v1.5` and `cross-encoder/ms-marco-MiniLM-L-6-v2`. Text generation defaults to Pollinations; OpenAI or Groq can be enabled with a key.

**Deliberately not used:** Pusher and Resend. Chat uses authenticated 3-second polling; guardian links are copy-only.

**Demo assets:** the venue catalogue and seed profiles are fictional/curated for this assignment. Category artwork is bundled with the demo. No real user data or real ID documents are used.

**Deliberately not built:** real payments, real ID verification, real guardian emails, group-first plans, native apps, and a production moderation queue. The product labels these as demo boundaries rather than pretending they exist.

---

## 12. What would you build next?

1. Real pH Test ID verification through an eLitmus integration.
2. Group-first plans (3–4 people) to lower first-meet risk and increase supply per plan.
3. Missed-check-in alert: auto-notify the guardian if the timer expires.
4. Razorpay test-mode checkout with server-side verification.
5. WhatsApp/email reminders for plan time.
6. Reputation signals: reliability and plan history above photos.
7. A real human moderation queue with service-level targets.

---

## Before submitting

- [ ] Replace the Turso token with a **write-enabled** token in Vercel, then redeploy.
- [ ] Confirm `https://plusone-taupe-seven.vercel.app/api/health` returns `ok: true`.
- [ ] Open `/demo`, reset, and walk the Aarav → Meera → gate flow on mobile width.
- [ ] Keep the AI service fallback path enabled; do not block the demo on a sleeping model host.
- [ ] Label eLitmus as a proposal, not a partnership.
- [ ] Keep the synthetic-evaluation disclaimer visible.
