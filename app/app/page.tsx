import Link from "next/link";
import { ArrowRight, CalendarDays, Inbox, MapPin, Plus, ShieldCheck, Sparkles } from "lucide-react";
import { PlanCard } from "@/components/plan-card";
import { PlanFilters } from "@/components/plan-filters";
import { requireUser } from "@/lib/auth";
import { getFeedPlans, getIncomingRequests, getMyDates } from "@/lib/queries";

export const dynamic = "force-dynamic";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default async function DiscoverPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; budget?: string; q?: string }>;
}) {
  const params = await searchParams;
  const user = await requireUser();
  const plans = await getFeedPlans(user, params);
  const incoming = await getIncomingRequests(user.id);
  const dates = await getMyDates(user.id);
  const firstName = user.name.split(" ")[0];

  return (
    <div>
      <section className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="kicker">{greeting()}, {firstName}</p>
          <h1 className="display-lg mt-3 max-w-[720px] text-balance">
            What are you doing <span className="text-coral-500">this weekend?</span>
          </h1>
          <p className="mt-4 max-w-[560px] text-sm leading-6 text-ink-600">
            Find a real plan in {user.city}. Request to join, chat to shape it, and pass the safety gate before you meet.
          </p>
        </div>
        <Link href="/app/plans/new" className="btn-coral shrink-0">
          <Plus className="h-4 w-4" /> Create a plan
        </Link>
      </section>

      <section className="mt-7 grid gap-3 sm:grid-cols-3">
        <div className="flex items-center gap-3 rounded-2xl border border-ink-950/10 bg-white px-4 py-3.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-paper-200 text-ink-700"><CompassIcon /></span>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-ink-500">Open plans near you</p>
            <p className="mt-0.5 text-sm font-bold">{plans.length} plans</p>
          </div>
        </div>
        <Link href="/app/requests" className="flex items-center gap-3 rounded-2xl border border-ink-950/10 bg-white px-4 py-3.5 transition hover:border-ink-950/25">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-coral-500/10 text-coral-600"><Inbox className="h-4 w-4" /></span>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-ink-500">Waiting on you</p>
            <p className="mt-0.5 text-sm font-bold">{incoming.length} request{incoming.length === 1 ? "" : "s"}</p>
          </div>
        </Link>
        <Link href="/app/dates" className="flex items-center gap-3 rounded-2xl border border-ink-950/10 bg-white px-4 py-3.5 transition hover:border-ink-950/25">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sage-100 text-sage-700"><CalendarDays className="h-4 w-4" /></span>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-ink-500">Your dates</p>
            <p className="mt-0.5 text-sm font-bold">{dates.length} date{dates.length === 1 ? "" : "s"} planned</p>
          </div>
        </Link>
      </section>

      <section className="mt-7 flex flex-col gap-3 rounded-[24px] border border-ink-950/10 bg-ink-950 p-4 text-paper-50 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-paper-50/10 text-sage-300"><ShieldCheck className="h-4 w-4" /></span>
          <div>
            <p className="text-sm font-bold">The safety gate is on by default.</p>
            <p className="mt-1 text-[11px] leading-5 text-paper-200/65">Both verified · public venue · guardian added · mutual confirmation. No blind meets.</p>
          </div>
        </div>
        <Link href="/safety" className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-bold text-sage-300 hover:text-white">
          How it works <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </section>

      <section className="mt-10">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="kicker">Plans in {user.city}</p>
            <h2 className="display-md mt-2">Pick something worth leaving home for.</h2>
          </div>
          <span className="hidden items-center gap-1.5 text-[11px] font-semibold text-ink-500 sm:flex"><MapPin className="h-3.5 w-3.5" /> {user.area}</span>
        </div>
        <PlanFilters />

        {plans.length ? (
          <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {plans.map((plan, index) => (
              <PlanCard key={plan.id} plan={plan} index={index} />
            ))}
          </div>
        ) : (
          <div className="card mt-7 flex flex-col items-center px-6 py-16 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-coral-500/10 text-coral-600"><Sparkles className="h-6 w-6" /></span>
            <h3 className="mt-5 font-display text-3xl">No plans match that yet.</h3>
            <p className="mt-2 max-w-sm text-sm leading-6 text-ink-600">Try clearing a filter, or be the person who starts something. A good plan does not need a crowd.</p>
            <Link href="/app/plans/new" className="btn-primary mt-6"><Plus className="h-4 w-4" /> Create a plan</Link>
          </div>
        )}
      </section>
    </div>
  );
}

function CompassIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="12" r="8.5" />
      <path d="m14.8 9.2-1.7 4-4 1.7 1.7-4 4-1.7Z" />
    </svg>
  );
}
