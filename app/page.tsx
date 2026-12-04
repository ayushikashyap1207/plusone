import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CalendarDays,
  Check,
  Coffee,
  Flag,
  Heart,
  Lock,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  UserRoundCheck,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { dateTypeImage } from "@/lib/date-images";
import { SiteFooter } from "@/components/site-footer";

const demoPlans = [
  {
    title: "Make something lopsided at a pottery class",
    host: "Meera, 25",
    area: "Indiranagar",
    when: "Sun, 4:00 pm",
    price: "₹450",
    tint: "bg-[#F1E5D7]",
    accent: "text-[#A92C55]",
    emoji: "◌",
    category: "Creative",
  },
  {
    title: "Comedy open mic, terrible seats",
    host: "Kabir, 26",
    area: "Koramangala",
    when: "Fri, 7:30 pm",
    price: "₹300",
    tint: "bg-[#F3D9E2]",
    accent: "text-[#A92C55]",
    emoji: "♫",
    category: "Music",
  },
  {
    title: "Bookstore browse + chai",
    host: "Ananya, 24",
    area: "Church Street",
    when: "Sat, 5:00 pm",
    price: "₹200",
    tint: "bg-[#F1E5D7]",
    accent: "text-[#5B3548]",
    emoji: "▤",
    category: "Books",
  },
];

function PlanMock({
  plan,
  className = "",
}: {
  plan: (typeof demoPlans)[number];
  className?: string;
}) {
  return (
    <div className={`card w-[310px] p-5 ${className}`}>
      <div className="flex items-start justify-between gap-4">
        <span className="relative h-11 w-11 overflow-hidden rounded-xl bg-paper-200">
          <img src={dateTypeImage(plan.category)} alt="" className="h-full w-full object-cover" loading="lazy" />
        </span>
        <span className="pill text-[10px]">{plan.price}</span>
      </div>
      <h3 className="mt-5 font-display text-[21px] leading-[1.12] tracking-[-0.025em]">{plan.title}</h3>
      <div className="mt-5 flex flex-wrap gap-2 text-[11px] font-semibold text-ink-600">
        <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" />{plan.area}</span>
        <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5" />{plan.when}</span>
      </div>
      <div className="mt-5 flex items-center justify-between border-t border-ink-950/10 pt-4">
        <span className="flex items-center gap-2 text-xs font-semibold text-ink-700">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#E8B9C5] to-[#A92C55] text-[9px] text-white">
            {plan.host[0]}
          </span>
          {plan.host} <BadgeCheck className="h-3.5 w-3.5 text-sage-700" />
        </span>
        <span className="text-[11px] font-bold text-coral-600">View plan ↗</span>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <main className="heart-background">
      <SiteHeader />

      <section className="relative overflow-hidden pb-20 pt-10 sm:pt-16">
        <div className="pointer-events-none absolute -right-40 -top-32 h-[520px] w-[520px] rounded-full bg-coral-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -left-40 top-64 h-[380px] w-[380px] rounded-full bg-sage-300/20 blur-3xl" />
        <div className="container-page relative grid items-center gap-14 lg:grid-cols-[1.03fr_.97fr]">
          <div className="animate-rise">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-ink-950/10 bg-white/70 px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.13em] text-ink-700 backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-coral-500" />
              Dating for your first city
            </div>
            <h1 className="display-xl text-balance">
              Don’t swipe.
              <br />
              <span className="relative inline-block text-coral-500">
                Do something.
                <svg className="absolute -bottom-3 left-0 h-3 w-full text-coral-500/50" viewBox="0 0 300 12" fill="none" preserveAspectRatio="none">
                  <path d="M2 8C65 2 142 2 298 7" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                </svg>
              </span>
            </h1>
            <p className="mt-8 max-w-[520px] text-lg leading-8 text-ink-600">
              Plan-first dating for early-career people building a life in a new city. Find someone who wants to do the same thing this weekend—at a real place, at a real time.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link href="/signup" className="btn-coral px-7 py-3.5">
                Find your next plan <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link href="/demo" className="btn-secondary px-6 py-3.5">
                Try the live demo <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <Link href="/business" className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-bold text-coral-600 transition hover:text-coral-700">
              For eLitmus: the business case <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-ink-500">
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-sage-700" /> Verified people</span>
              <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4 text-sage-700" /> Public places only</span>
              <span className="inline-flex items-center gap-1.5"><Lock className="h-4 w-4 text-sage-700" /> No endless chat</span>
            </div>
          </div>

          <div className="relative mx-auto h-[540px] w-full max-w-[560px]">
            <div className="absolute -left-10 top-24 hidden origin-top-left rotate-[-7deg] scale-[.78] sm:block">
              <PlanMock plan={demoPlans[1]} className="opacity-80" />
            </div>
            <div className="absolute right-0 top-0 z-10 sm:right-2">
              <PlanMock plan={demoPlans[0]} />
            </div>
            <div className="absolute bottom-0 left-1/2 z-20 -translate-x-1/2 rotate-[3deg] sm:left-[50px] sm:translate-x-0">
              <PlanMock plan={demoPlans[2]} />
            </div>
            <div className="absolute -right-6 top-[330px] z-30 hidden rounded-2xl border border-ink-950/10 bg-ink-950 p-4 text-paper-50 shadow-lift sm:block">
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-paper-300">
                <span className="h-1.5 w-1.5 rounded-full bg-sage-300" /> Safety gate
              </div>
              <div className="mt-3 grid gap-2 text-xs text-paper-200">
                <span className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-sage-300" /> Both verified</span>
                <span className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-sage-300" /> Public venue</span>
                <span className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-sage-300" /> Guardian added</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-ink-950/10 bg-white/55">
        <div className="container-page grid gap-8 py-8 sm:grid-cols-3">
          {[
            ["01", "The problem", "Dating apps optimise for more swiping. You optimise for a free Sunday and a life outside work."],
            ["02", "The shift", "Start with the plan, not the profile. The activity gives the conversation a reason to exist."],
            ["03", "The guardrail", "No blind meetings. A safety gate stands between a plan and a first date."],
          ].map(([number, title, copy]) => (
            <div key={number} className="flex gap-4">
              <span className="font-display text-2xl text-coral-500">{number}</span>
              <div>
                <p className="text-sm font-bold">{title}</p>
                <p className="mt-1 text-sm leading-6 text-ink-600">{copy}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="how-it-works" className="container-page py-24">
        <div className="mx-auto max-w-[720px] text-center">
          <p className="kicker">The simple version</p>
          <h2 className="display-lg mt-4 text-balance">
            A first date should feel like <span className="text-coral-500">a plan</span>, not a performance.
          </h2>
          <p className="mx-auto mt-5 max-w-[580px] text-base leading-7 text-ink-600">
            PlusOne flips the usual order. You find something worth doing, then meet the person who also wants to do it. The chat is for logistics, not a second job.
          </p>
        </div>

        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {[
            {
              icon: Sparkles,
              step: "01",
              title: "Pick a plan",
              copy: "Pottery, a food walk, a Sunday run. Choose a real activity with a time, place, and budget.",
            },
            {
              icon: MessageCircle,
              step: "02",
              title: "Meet the person",
              copy: "Request to join. If they accept, chat only to shape the plan and sort logistics.",
            },
            {
              icon: UserRoundCheck,
              step: "03",
              title: "Pass the gate",
              copy: "Both verified, public venue, guardian added. Then confirm the date and show up.",
            },
          ].map((item) => (
            <div key={item.step} className="card p-7">
              <div className="flex items-center justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-paper-200 text-ink-950">
                  <item.icon className="h-5 w-5" />
                </span>
                <span className="font-display text-2xl text-ink-300">{item.step}</span>
              </div>
              <h3 className="mt-7 font-display text-3xl tracking-[-0.03em]">{item.title}</h3>
              <p className="mt-3 text-sm leading-6 text-ink-600">{item.copy}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="ai" className="border-y border-sand-300/70 bg-white/55 py-24">
        <div className="container-page grid items-center gap-14 lg:grid-cols-[.88fr_1.12fr]">
          <div>
            <p className="kicker">The AI wingman</p>
            <h2 className="display-lg mt-4 text-balance">A little AI.<br /><span className="text-coral-500">A lot less admin.</span></h2>
            <p className="mt-6 max-w-[470px] text-[15px] leading-7 text-ink-600">
              Plan Copilot turns a vague idea into three real, public date plans. It retrieves from a curated catalogue, validates every venue, and falls back gracefully when the model cannot help.
            </p>
            <div className="mt-8 grid gap-3 text-sm font-semibold text-ink-700">
              {[
                "Retrieval over a curated Bengaluru date catalogue",
                "Structured plans, budget checks, and public-venue validation",
                "No invented venues. No AI deciding who is safe.",
              ].map((line) => (
                <span key={line} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-coral-500/10 text-coral-600"><Check className="h-3 w-3" strokeWidth={3} /></span>
                  {line}
                </span>
              ))}
            </div>
            <Link href="/app/plans/new" className="btn-coral mt-8">Try Plan Copilot <ArrowUpRight className="h-4 w-4" /></Link>
          </div>

          <div className="relative overflow-hidden rounded-[32px] border border-sand-300 bg-paper-100 p-5 shadow-lift sm:p-8">
            <div className="flex items-center justify-between">
              <span className="pill"><Sparkles className="h-3.5 w-3.5 text-coral-500" /> Plan Copilot</span>
              <span className="rounded-full bg-sage-100 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.08em] text-sage-700">AI-assisted</span>
            </div>
            <div className="mt-5 rounded-2xl bg-white p-4 shadow-card">
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink-500">You said</p>
              <p className="mt-2 text-sm leading-6 text-ink-800">“Something creative and low pressure near Indiranagar under ₹500.”</p>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              {demoPlans.map((plan) => (
                <div key={plan.title} className="overflow-hidden rounded-2xl border border-sand-300 bg-white">
                  <img src={dateTypeImage(plan.category)} alt="" className="h-24 w-full object-cover" loading="lazy" />
                  <div className="p-3">
                    <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-ink-500">{plan.category}</p>
                    <p className="mt-1 text-xs font-bold leading-4">{plan.title}</p>
                    <p className="mt-2 text-[10px] font-semibold text-coral-600">{plan.area} · {plan.price}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-sand-300/70 pt-4">
              <span className="text-[10px] font-semibold text-ink-500">Retrieved from the venue catalogue · validated</span>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-sage-700"><Check className="h-3 w-3" /> Human chooses</span>
            </div>
          </div>
        </div>
      </section>

      <section id="safety" className="relative overflow-hidden bg-ink-950 py-24 text-paper-50">
        <div className="pointer-events-none absolute -right-24 -top-24 h-[420px] w-[420px] rounded-full bg-coral-500/20 blur-3xl" />
        <div className="container-page relative grid items-center gap-14 lg:grid-cols-[.9fr_1.1fr]">
          <div>
            <p className="kicker text-paper-300/70">Safety, not theatre</p>
            <h2 className="display-lg mt-4 text-balance">
              No endless chat.
              <br />
              <span className="text-coral-400">No blind meets.</span>
            </h2>
            <p className="mt-6 max-w-[480px] text-base leading-7 text-paper-200/75">
              Every first date has to pass a safety gate: verified people, a public venue, a guardian, and mutual confirmation. The app doesn’t promise safety. It gives you a better starting point.
            </p>
            <Link href="/safety" className="btn-secondary mt-8 border-paper-50/20 bg-transparent text-paper-50 hover:bg-paper-50/10">
              Read the safety promise <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { icon: BadgeCheck, title: "ID verified", copy: "A badge that means an ID and selfie were checked. Not a background check." },
              { icon: MapPin, title: "Public venue", copy: "First dates happen in cafés, studios, and parks. Never at home." },
              { icon: Heart, title: "Guardian link", copy: "Share the plan and check-in status with someone you trust." },
              { icon: Flag, title: "Human review", copy: "Reports go to a person. Repeat harm gets a device and phone ban." },
            ].map((item) => (
              <div key={item.title} className="rounded-[24px] border border-paper-50/15 bg-paper-50/[0.06] p-6">
                <item.icon className="h-5 w-5 text-sage-300" />
                <h3 className="mt-5 text-lg font-bold">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-paper-200/70">{item.copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-24">
        <div className="grid gap-12 lg:grid-cols-[.9fr_1.1fr] lg:items-center">
          <div>
            <p className="kicker">A quieter kind of dating app</p>
            <h2 className="display-lg mt-4 text-balance">
              Built for the first 90 days in a new city.
            </h2>
            <p className="mt-5 max-w-[500px] text-base leading-7 text-ink-600">
              You moved for the job. The city is new. Your friends are on a group chat in another time zone. PlusOne is for the version of you that wants to leave the apartment and do something—not scroll through 4,000 faces.
            </p>
            <div className="mt-8 grid gap-3 text-sm font-semibold text-ink-700">
              {[
                "A plan-first feed, not a profile-first catalogue",
                "A safety gate before the first date",
                "A clear metric: dates completed, not time in app",
              ].map((line) => (
                <span key={line} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-sage-100 text-sage-700">
                    <Check className="h-3 w-3" strokeWidth={3} />
                  </span>
                  {line}
                </span>
              ))}
            </div>
          </div>

          <div className="relative rounded-[36px] border border-ink-950/10 bg-gradient-to-br from-paper-200 via-paper-100 to-[#F3DDE4] p-5 sm:p-8">
            <div className="card p-6 sm:p-8">
              <div className="flex items-center justify-between">
                <span className="pill"><span className="h-1.5 w-1.5 rounded-full bg-sage-500" /> This weekend in Bengaluru</span>
                <span className="text-xs font-bold text-ink-500">7 plans</span>
              </div>
              <div className="mt-6 grid gap-3">
                {demoPlans.map((plan) => (
                  <div key={plan.title} className="flex items-center gap-4 rounded-2xl border border-ink-950/10 bg-paper-50 p-3.5">
                    <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-paper-200">
                      <img src={dateTypeImage(plan.category)} alt="" className="h-full w-full object-cover" loading="lazy" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold">{plan.title}</p>
                      <p className="mt-0.5 text-[11px] text-ink-500">{plan.area} · {plan.when} · {plan.price}</p>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-ink-400" />
                  </div>
                ))}
              </div>
              <div className="mt-5 rounded-2xl bg-ink-950 p-4 text-paper-50">
                <div className="flex items-center gap-2 text-xs font-bold">
                  <ShieldCheck className="h-4 w-4 text-sage-300" /> Safety gate complete
                </div>
                <p className="mt-2 text-xs leading-5 text-paper-200/70">Both verified · Public venue · Guardian added · Mutual confirmation</p>
              </div>
            </div>
            <span className="absolute -bottom-4 -right-3 rotate-[-4deg] rounded-full bg-coral-500 px-4 py-2 text-xs font-bold text-white shadow-lift">
              less chat, more plans
            </span>
          </div>
        </div>
      </section>

      <section className="border-y border-ink-950/10 bg-paper-100 py-12">
        <div className="container-page flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-[720px]">
            <p className="kicker">Distribution advantage</p>
            <h2 className="display-md mt-3">1M+ early-career candidates. One city at a time.</h2>
            <p className="mt-3 text-sm leading-6 text-ink-600">
              The eLitmus base gives PlusOne a pH-verified audience and a zero-CAC launch path. Read the acquisition plan, revenue model, legal assumptions, and decision log.
            </p>
          </div>
          <Link href="/business" className="btn-secondary shrink-0">
            Read the business case <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <section id="pricing" className="border-y border-ink-950/10 bg-white/55 py-24">
        <div className="container-page">
          <div className="mx-auto max-w-[650px] text-center">
            <p className="kicker">Simple membership</p>
            <h2 className="display-lg mt-4">Safety is free. Convenience is optional.</h2>
            <p className="mt-5 text-base leading-7 text-ink-600">You should never have to pay to see a safety checklist. Plus is for more requests, more plan ideas, and priority on the plans you want.</p>
          </div>
          <div className="mx-auto mt-12 grid max-w-[860px] gap-5 md:grid-cols-2">
            <div className="card p-8">
              <p className="kicker">Free</p>
              <p className="mt-4 font-display text-5xl">₹0</p>
              <p className="mt-2 text-sm text-ink-600">Everything you need to meet safely.</p>
              <div className="mt-7 grid gap-3 text-sm text-ink-700">
                {["Create a profile", "Create and join plans", "Chat after acceptance", "Safety gate, guardian, check-in", "Report and block"].map((item) => (
                  <span key={item} className="flex items-center gap-2"><Check className="h-4 w-4 text-sage-700" />{item}</span>
                ))}
              </div>
              <Link href="/signup" className="btn-secondary mt-8 w-full">Start free</Link>
            </div>
            <div className="relative overflow-hidden rounded-[26px] bg-ink-950 p-8 text-paper-50 shadow-lift">
              <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-coral-500/30 blur-2xl" />
              <div className="flex items-center justify-between">
                <p className="kicker text-paper-300/70">Plus</p>
                <span className="pill-dark text-[10px]">Most popular</span>
              </div>
              <p className="mt-4 font-display text-5xl">₹149<span className="text-lg text-paper-300/60">/mo</span></p>
              <p className="mt-2 text-sm text-paper-200/70">For people who want to be a little more intentional.</p>
              <div className="mt-7 grid gap-3 text-sm text-paper-100">
                {["10 requests a week", "Priority on full plans", "Plan ideas when you are stuck", "Venue perks from partners", "Support the product"].map((item) => (
                  <span key={item} className="flex items-center gap-2"><Check className="h-4 w-4 text-sage-300" />{item}</span>
                ))}
              </div>
              <Link href="/app/premium" className="btn-coral mt-8 w-full">Try Plus in demo</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-24">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.15fr]">
          <div>
            <p className="kicker">Questions, answered</p>
            <h2 className="display-lg mt-4">The things people ask before they trust a dating app.</h2>
            <p className="mt-5 max-w-md text-sm leading-6 text-ink-600">
              The honest answers matter more than the marketing. PlusOne is a working product demo built around a simple idea: the first date is the product.
            </p>
          </div>
          <div className="divide-y divide-ink-950/10 border-y border-ink-950/10">
            {[
              ["Is this another swipe app?", "No. You browse real plans, not an endless stack of faces. The plan comes first, and the chat has a job."],
              ["Does verification mean someone is safe?", "No. It means we checked an ID and a selfie. It is not a background check and not a guarantee. The safety gate gives you better defaults."],
              ["Do I have to meet immediately?", "No. You can chat, request a video call, or decline. No forced deadline. Pressure is not a feature."],
              ["Who can see my data?", "Your profile is visible to people in your city. Your email, ID documents, and exact location are not public. This demo uses fictional data."],
              ["Is this only for Bengaluru?", "The demo is Bengaluru-first because density matters. The product is designed to launch city by city, not everywhere at once."],
            ].map(([question, answer]) => (
              <details key={question} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold">
                  {question}
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-ink-950/15 text-lg text-ink-500 transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 max-w-[620px] text-sm leading-6 text-ink-600">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page pb-24">
        <div className="relative overflow-hidden rounded-[36px] bg-coral-500 px-6 py-16 text-center text-white sm:px-12">
          <div className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-20 -right-20 h-64 w-64 rounded-full bg-ink-950/20 blur-2xl" />
          <p className="kicker relative text-white/70">Your next Sunday is coming</p>
          <h2 className="display-lg relative mx-auto mt-4 max-w-[660px] text-balance">Don’t spend it explaining your job to a stranger over another dinner.</h2>
          <p className="relative mx-auto mt-5 max-w-[520px] text-sm leading-6 text-white/80">Find a plan worth showing up for. Then find the person.</p>
          <div className="relative mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/signup" className="btn bg-ink-950 text-paper-50 hover:bg-ink-800">Create your profile <ArrowUpRight className="h-4 w-4" /></Link>
            <Link href="/demo" className="btn border border-white/30 bg-white/10 text-white hover:bg-white/20">See the demo <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="relative mt-8 flex flex-wrap justify-center gap-5 text-[11px] font-bold uppercase tracking-[0.12em] text-white/60">
            <span className="inline-flex items-center gap-1.5"><Coffee className="h-3.5 w-3.5" /> Real plans</span>
            <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5" /> Real safety gate</span>
            <span className="inline-flex items-center gap-1.5"><Heart className="h-3.5 w-3.5" /> Real people</span>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
