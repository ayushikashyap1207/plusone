import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Building2,
  CircleDollarSign,
  HeartHandshake,
  Mail,
  Repeat2,
  Scale,
  ShieldCheck,
  Sparkles,
  Store,
  Target,
  Users,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

const assets = [
  {
    icon: BadgeCheck,
    title: "pH-verified badge",
    copy: "A verified education and test record is a stronger identity signal than an unverified photo or a self-reported job title. It gives the safety layer something real to stand on.",
  },
  {
    icon: Users,
    title: "Cohort matching",
    copy: "Same batch, same city, same career stage. PlusOne can introduce people who are already navigating the same transition, instead of guessing from a bio.",
  },
  {
    icon: Mail,
    title: "Owned distribution",
    copy: "Email and WhatsApp to an existing early-career base is a zero-CAC launch channel. The first city does not need to buy attention.",
  },
];

const funnel = [
  ["eLitmus mail / WhatsApp", "Warm audience, city-segmented"],
  ["Sign up + pH-verified", "One trusted identity signal"],
  ["Join or host a plan", "The first meaningful action"],
  ["Pass the safety gate", "Verification, venue, guardian, consent"],
  ["Date completed", "The product's real success metric"],
];

const unitEconomics = [
  ["CAC", "≈ ₹0 via the eLitmus base", "Paid social at ₹150–₹300 if used"],
  ["Plus conversion", "8% of monthly active users", "₹149 / month"],
  ["Blended revenue / MAU", "≈ ₹12 / month", "Subscription only"],
  ["Venue revenue", "₹20–₹50 per completed date", "Or a featured-slot fee"],
  ["Gross margin", "≈ 85% digital, ≈ 60% venue", "Before team costs"],
  ["Break-even example", "≈ 1,000 MAU + 2 venue partners", "Illustrative, not a forecast"],
];

const decisions = [
  ["Plan-first, not profile-first", "Swipe feed", "Intent is visible before the first message. The date is the product, not a reward for scrolling."],
  ["Guardian at the gate, not at signup", "Guardian required at registration", "A guardian request at signup adds friction before the user has a reason to meet. Ask at the moment the date is being unlocked."],
  ["Curated venues only", "Free-text locations", "Controls venue risk, keeps plans public, and creates a clean partnership surface."],
  ["Server-enforced safety gate", "Client-side checklist", "A client check can be bypassed. The gate is database state, not a UI promise."],
  ["One city first", "National launch", "Density beats breadth. A feed with 30 real plans is a product; a feed with 3 is a dead room."],
  ["AI as a bounded service", "AI in every surface", "Planning is the supply bottleneck. Safety decisions stay deterministic, and the app still works if the model is down."],
];

export default function BusinessPage() {
  return (
    <main className="heart-background">
      <SiteHeader />

      <section className="relative overflow-hidden pb-20 pt-14 sm:pt-20">
        <div className="pointer-events-none absolute -right-32 -top-24 h-[440px] w-[440px] rounded-full bg-coral-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -left-32 top-72 h-[320px] w-[320px] rounded-full bg-sage-300/20 blur-3xl" />
        <div className="container-page relative">
          <div className="max-w-[860px]">
            <div className="inline-flex items-center gap-2 rounded-full border border-ink-950/10 bg-white/70 px-3.5 py-2 text-[10px] font-bold uppercase tracking-[0.14em] text-ink-700 backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-coral-500" />
              Business case · eLitmus pH base
            </div>
            <h1 className="display-xl mt-7 max-w-[900px] text-balance">
              The plan is the product.
              <br />
              <span className="text-coral-500">The distribution is the advantage.</span>
            </h1>
            <p className="mt-7 max-w-[660px] text-lg leading-8 text-ink-600">
              PlusOne is not another swipe app. It is a plan-first dating product for early-career people building a life in a new city. The eLitmus base gives it something most dating products have to buy: a verified, city-segmented audience that already shares a career stage.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/demo" className="btn-coral px-7 py-3.5">
                Try the demo <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link href="/legal" className="btn-secondary px-6 py-3.5">
                Read the legal assumptions <Scale className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["1M+", "early-career candidates in the eLitmus base"],
              ["₹0", "target CAC for the first city"],
              ["1", "city at a time, starting with Bengaluru"],
              ["₹0", "safety features behind a paywall"],
            ].map(([value, label]) => (
              <div key={label} className="rounded-2xl border border-ink-950/10 bg-white/70 p-5 backdrop-blur">
                <p className="font-display text-4xl tracking-[-0.04em]">{value}</p>
                <p className="mt-2 text-[11px] leading-5 text-ink-500">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-ink-950/10 bg-white/55 py-20">
        <div className="container-page grid gap-12 lg:grid-cols-[.86fr_1.14fr] lg:items-start">
          <div>
            <p className="kicker">The unfair asset</p>
            <h2 className="display-lg mt-4 text-balance">Do not start from an empty city.</h2>
            <p className="mt-5 max-w-[470px] text-sm leading-7 text-ink-600">
              The hardest part of a dating marketplace is not the app. It is having enough real people, in one place, at the same time, with a reason to show up. The eLitmus base changes that cold-start equation.
            </p>
            <div className="mt-7 rounded-2xl border border-sand-300 bg-paper-100 p-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink-500">Important framing</p>
              <p className="mt-2 text-[11px] leading-5 text-ink-600">
                This is a partnership proposal, not a claim that eLitmus has endorsed the product. The demo UI labels the pH badge as a demo verification signal.
              </p>
            </div>
          </div>
          <div className="grid gap-3">
            {assets.map((asset) => (
              <div key={asset.title} className="card flex gap-4 p-5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-paper-200 text-ink-950">
                  <asset.icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-sm font-bold">{asset.title}</h3>
                  <p className="mt-1.5 text-[12px] leading-6 text-ink-600">{asset.copy}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-20">
        <div className="max-w-[760px]">
          <p className="kicker">Acquisition and cold start</p>
          <h2 className="display-lg mt-4 text-balance">One city. Enough plans to make the feed feel alive.</h2>
          <p className="mt-5 text-sm leading-7 text-ink-600">
            A plan app is dead if a city has three plans. The launch playbook is deliberately narrow: pick Bengaluru, seed the catalogue, recruit hosts, and only then open the funnel.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-[1.02fr_.98fr]">
          <div className="space-y-3">
            {[
              ["01", "Seed 30–50 plans before launch", "Use the curated venue catalogue to fill the first feed. A visitor should never see an empty room."],
              ["02", "Recruit hosts, not just users", "Hosts create supply. Give the first 100 hosts a verified badge and a featured slot."],
              ["03", "Launch to one cohort at a time", "City + graduation year + career stage. Density is the product."],
              ["04", "Make the first plan easy to join", "One request, one note, one accepted yes. No application form."],
              ["05", "Measure dates completed", "Not time in app, not matches, not messages. A completed public date is the outcome."],
            ].map(([number, title, copy]) => (
              <div key={number} className="flex gap-4 rounded-2xl border border-ink-950/10 bg-white p-5">
                <span className="font-display text-2xl text-coral-500">{number}</span>
                <div>
                  <p className="text-sm font-bold">{title}</p>
                  <p className="mt-1 text-[12px] leading-6 text-ink-600">{copy}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-[28px] border border-ink-950/10 bg-ink-950 p-6 text-paper-50">
            <p className="flex items-center gap-2 text-xs font-bold"><Target className="h-4 w-4 text-sage-300" /> The first funnel</p>
            <div className="mt-6 grid gap-2">
              {funnel.map(([step, detail], index) => (
                <div key={step}>
                  <div className="flex items-center gap-3 rounded-xl border border-paper-50/10 bg-paper-50/[0.06] px-4 py-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-coral-500 text-[10px] font-bold text-white">{index + 1}</span>
                    <div>
                      <p className="text-xs font-bold">{step}</p>
                      <p className="mt-0.5 text-[10px] text-paper-200/55">{detail}</p>
                    </div>
                  </div>
                  {index < funnel.length - 1 ? <div className="ml-7 h-3 w-px bg-paper-50/15" /> : null}
                </div>
              ))}
            </div>
            <p className="mt-5 border-t border-paper-50/10 pt-4 text-[10px] leading-5 text-paper-200/50">
              Define the funnel before spending on acquisition. The first metric is not signups; it is the first completed plan.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {[
            { icon: Repeat2, title: "Host +1 loop", copy: "A host invites a friend to join the plan. The name is the mechanic: PlusOne." },
            { icon: HeartHandshake, title: "Referral", copy: "Invite a friend; both get a boosted plan slot after their first completed date." },
            { icon: Store, title: "Venue partners", copy: "Cafés and studios get featured slots and a reason to bring two new customers through the door." },
          ].map((item) => (
            <div key={item.title} className="rounded-2xl border border-ink-950/10 bg-white p-5">
              <item.icon className="h-5 w-5 text-sage-700" />
              <p className="mt-4 text-sm font-bold">{item.title}</p>
              <p className="mt-1 text-[11px] leading-5 text-ink-500">{item.copy}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-ink-950/10 bg-white/55 py-20">
        <div className="container-page">
          <div className="max-w-[760px]">
            <p className="kicker">Revenue model</p>
            <h2 className="display-lg mt-4 text-balance">Keep safety free. Charge for convenience and distribution.</h2>
            <p className="mt-5 text-sm leading-7 text-ink-600">
              The revenue model is designed so the person taking the risk never has to pay to see a safety checklist. Venues and optional convenience pay for the product.
            </p>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {[
              { icon: Store, title: "Venue partnerships", price: "Featured slot / per date", copy: "Cafés, studios, and activity venues pay for a featured plan slot or a per-completed-date fee. The user does not pay to meet.", tag: "Aligned with real dates" },
              { icon: Sparkles, title: "PlusOne Plus", price: "₹149 / month", copy: "Free users get a complete safety product and a monthly request limit. Plus adds more requests, priority on nearly full plans, and extra plan ideas.", tag: "Convenience, not safety" },
              { icon: Building2, title: "Sponsored plans", price: "Brand experience", copy: "A brand hosts a workshop, a trail, or a tasting. The plan is clearly labelled and the venue is real. Higher margin than display ads.", tag: "Native to the product" },
              { icon: CircleDollarSign, title: "eLitmus revenue share", price: "Paid service", copy: "Position PlusOne as a paid service for the existing candidate base. The distribution partner earns a share of subscription revenue.", tag: "The brief's actual goal" },
            ].map((stream) => (
              <div key={stream.title} className="card p-5 sm:p-6">
                <div className="flex items-start justify-between gap-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-paper-200 text-ink-950"><stream.icon className="h-4 w-4" /></span>
                  <span className="pill text-[9px]">{stream.tag}</span>
                </div>
                <h3 className="mt-5 font-display text-2xl tracking-[-0.03em]">{stream.title}</h3>
                <p className="mt-1 text-[11px] font-bold text-coral-600">{stream.price}</p>
                <p className="mt-3 text-[12px] leading-6 text-ink-600">{stream.copy}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-[.9fr_1.1fr] lg:items-start">
            <div>
              <p className="kicker">Illustrative unit economics</p>
              <h3 className="display-md mt-3">Rough numbers, explicit assumptions.</h3>
              <p className="mt-3 text-[12px] leading-6 text-ink-600">
                These are planning assumptions, not a forecast. The point is to show the shape of the business: near-zero acquisition from the eLitmus base, a low-price subscription, and venue revenue that scales with completed dates.
              </p>
              <div className="mt-5 rounded-2xl border border-sand-300 bg-paper-100 p-4 text-[11px] leading-5 text-ink-600">
                <p className="font-bold text-ink-950">Break-even sketch</p>
                <p className="mt-1">1,000 MAU × 8% Plus × ₹149 ≈ ₹11,920/month. Two venue partners at ₹2,000 + 100 completed dates × ₹30 ≈ ₹7,000/month. Total ≈ ₹18,920/month before team costs.</p>
              </div>
            </div>
            <div className="overflow-hidden rounded-2xl border border-sand-300 bg-white">
              <table className="w-full text-left text-[11px]">
                <thead className="bg-paper-100 text-[9px] font-bold uppercase tracking-[0.1em] text-ink-500">
                  <tr>
                    <th className="px-4 py-3">Line</th>
                    <th className="px-4 py-3">Assumption</th>
                    <th className="px-4 py-3">Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand-300/70">
                  {unitEconomics.map(([line, assumption, note]) => (
                    <tr key={line}>
                      <td className="px-4 py-3 font-semibold">{line}</td>
                      <td className="px-4 py-3 text-ink-600">{assumption}</td>
                      <td className="px-4 py-3 text-ink-500">{note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-20">
        <div className="grid gap-10 lg:grid-cols-[.72fr_1.28fr] lg:items-start">
          <div>
            <p className="kicker">Decision log</p>
            <h2 className="display-lg mt-4 text-balance">Why we built it this way.</h2>
            <p className="mt-5 text-sm leading-7 text-ink-600">
              The brief asked for reasoning, not just features. These are the choices that shaped the product, and the alternatives we deliberately rejected.
            </p>
          </div>
          <div className="overflow-hidden rounded-2xl border border-sand-300 bg-white">
            <table className="w-full text-left text-[11px]">
              <thead className="bg-paper-100 text-[9px] font-bold uppercase tracking-[0.1em] text-ink-500">
                <tr>
                  <th className="px-4 py-3">Decision</th>
                  <th className="px-4 py-3">Rejected</th>
                  <th className="px-4 py-3">Reasoning</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-300/70">
                {decisions.map(([decision, rejected, reason]) => (
                  <tr key={decision}>
                    <td className="px-4 py-3 font-semibold">{decision}</td>
                    <td className="px-4 py-3 text-ink-500">{rejected}</td>
                    <td className="px-4 py-3 text-ink-600">{reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="border-y border-ink-950/10 bg-white/55 py-20">
        <div className="container-page grid gap-10 lg:grid-cols-[1fr_1fr]">
          <div>
            <p className="kicker">Legal and compliance</p>
            <h2 className="display-lg mt-4 text-balance">Trust is a product surface, not a footer link.</h2>
            <p className="mt-5 text-sm leading-7 text-ink-600">
              The legal page is written as a set of design assumptions to validate with counsel. It covers the areas a real India launch would need to resolve before opening the gate.
            </p>
            <Link href="/legal" className="btn-secondary mt-7">
              Read the legal page <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              ["DPDP Act 2023", "Consent, purpose limitation, deletion, retention."],
              ["IT Rules", "Terms, grievance officer, report/block, takedown."],
              ["Payments", "Razorpay, GST, refunds, no user-to-user payments."],
              ["Verification", "No Aadhaar storage; pH ID, email, or phone."],
              ["Guardian", "Consent from the guardian, limited data sharing."],
              ["Safety claims", "Reduces risk; does not guarantee safety."],
            ].map(([title, copy]) => (
              <div key={title} className="rounded-2xl border border-ink-950/10 bg-white p-4">
                <p className="flex items-center gap-2 text-xs font-bold"><Scale className="h-3.5 w-3.5 text-sage-700" /> {title}</p>
                <p className="mt-1.5 text-[11px] leading-5 text-ink-500">{copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-20">
        <div className="grid gap-10 lg:grid-cols-[.9fr_1.1fr]">
          <div>
            <p className="kicker">What we measure</p>
            <h2 className="display-lg mt-4 text-balance">Product metrics first. AI metrics second.</h2>
            <p className="mt-5 text-sm leading-7 text-ink-600">
              The AI Quality Console is a supporting surface. The business is judged by whether people create plans, join them, pass the gate, and show up.
            </p>
            <div className="mt-7 grid gap-2">
              {[
                ["Plans created / week", "Supply health"],
                ["Request-to-meet conversion", "Intent quality"],
                ["Safety-gate completion", "Friction and trust"],
                ["Check-in rate", "Real-world follow-through"],
                ["30-day retention", "Whether the loop repeats"],
                ["Dates completed", "The outcome metric"],
              ].map(([metric, why]) => (
                <div key={metric} className="flex items-center justify-between gap-4 rounded-xl border border-ink-950/10 bg-white px-4 py-3">
                  <span className="text-xs font-bold">{metric}</span>
                  <span className="text-[10px] text-ink-500">{why}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-[28px] border border-ink-950/10 bg-paper-100 p-6">
            <p className="flex items-center gap-2 text-xs font-bold"><ShieldCheck className="h-4 w-4 text-sage-700" /> AI failure modes</p>
            <div className="mt-5 overflow-hidden rounded-2xl border border-sand-300 bg-white">
              <table className="w-full text-left text-[11px]">
                <thead className="bg-paper-200 text-[9px] font-bold uppercase tracking-[0.1em] text-ink-500">
                  <tr>
                    <th className="px-4 py-3">Failure</th>
                    <th className="px-4 py-3">Product behavior</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand-300/70">
                  {[
                    ["AI service is down", "Manual plan creation stays available; Copilot falls back to the TypeScript planner."],
                    ["LLM provider is slow or down", "Curated catalogue plans are returned instead of a blank state."],
                    ["Model invents a venue", "Server validation rejects it; only catalogue venues are allowed."],
                    ["Safety classifier is uncertain", "The deterministic gate still applies; high-risk signals go to human review."],
                    ["Prompt is unsafe or meaningless", "Rate limits and prompt validation reject it before generation."],
                  ].map(([failure, behavior]) => (
                    <tr key={failure}>
                      <td className="px-4 py-3 font-semibold">{failure}</td>
                      <td className="px-4 py-3 text-ink-600">{behavior}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-[10px] leading-5 text-ink-500">
              Safety recall is 86.8% on a synthetic, demo-scale set. That means the classifier misses some risky content. The deterministic gate and human review are not optional.
            </p>
          </div>
        </div>
      </section>

      <section className="container-page pb-24">
        <div className="relative overflow-hidden rounded-[36px] bg-ink-950 px-6 py-14 text-center text-paper-50 sm:px-12">
          <div className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full bg-coral-500/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -right-20 h-64 w-64 rounded-full bg-sage-500/20 blur-3xl" />
          <p className="kicker relative text-paper-300/60">See the loop, not the slide</p>
          <h2 className="display-lg relative mx-auto mt-4 max-w-[700px] text-balance">The business case only matters if the product works.</h2>
          <p className="relative mx-auto mt-5 max-w-[560px] text-sm leading-6 text-paper-200/65">
            Open the resettable demo, follow Aarav and Meera through the plan and safety gate, then inspect the trust desk and AI Quality Console.
          </p>
          <div className="relative mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/demo" className="btn-coral">Open the demo <ArrowRight className="h-4 w-4" /></Link>
            <Link href="/safety" className="btn border border-white/25 bg-white/5 text-white hover:bg-white/10">Safety centre</Link>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
