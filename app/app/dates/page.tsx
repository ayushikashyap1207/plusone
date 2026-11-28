import Link from "next/link";
import { ArrowUpRight, CalendarHeart, Check, ShieldCheck } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { dateTypeImage } from "@/lib/date-images";
import { requireUser } from "@/lib/auth";
import { getMyDates } from "@/lib/queries";
import { formatDate, formatTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DatesPage() {
  const user = await requireUser();
  const dates = await getMyDates(user.id);
  const upcoming = dates.filter((date) => new Date(date.starts_at).getTime() >= Date.now() - 24 * 60 * 60 * 1000);
  const past = dates.filter((date) => !upcoming.includes(date));

  return (
    <div>
      <div className="max-w-[720px]">
        <p className="kicker">Your dates</p>
        <h1 className="display-lg mt-3">The part that happens offline.</h1>
        <p className="mt-4 text-sm leading-6 text-ink-600">
          A confirmed date is not a match. It is a plan with a place, a time, and a safety gate behind it. Here is what is coming up.
        </p>
      </div>

      <section className="mt-9 max-w-[880px]">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-display text-3xl tracking-[-0.03em]"><CalendarHeart className="h-5 w-5 text-coral-500" /> Upcoming</h2>
          <span className="pill text-[10px]">{upcoming.length} planned</span>
        </div>
        <div className="mt-4 grid gap-3">
          {upcoming.length ? upcoming.map((date) => (
            <Link key={date.id} href={`/app/dates/${date.id}`} className="card group flex items-center gap-4 p-4 transition hover:-translate-y-0.5 hover:border-ink-950/25 sm:p-5">
              <span className="relative hidden h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-paper-200 sm:block">
                <img src={dateTypeImage(date.plan_category)} alt="" className="h-full w-full object-cover" loading="lazy" />
              </span>
              <Avatar name={date.other_name} photo={date.other_photo} size="md" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{date.plan_title}</p>
                <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-ink-500">
                  <span>{formatDate(date.starts_at)} · {formatTime(date.starts_at)}</span>
                  <span>{date.venue}</span>
                </p>
                <p className="mt-1 text-[10px] font-semibold text-ink-500">with {date.other_name}</p>
              </div>
              <span className={`hidden rounded-full px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.08em] sm:block ${date.safety_complete ? "bg-sage-100 text-sage-700" : "bg-gold-100 text-[#7A5A43]"}`}>
                {date.safety_complete ? <span className="inline-flex items-center gap-1"><Check className="h-3 w-3" /> Gate complete</span> : "Gate open"}
              </span>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-ink-400 transition group-hover:text-coral-600" />
            </Link>
          )) : (
            <div className="card flex flex-col items-center px-6 py-14 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sage-100 text-sage-700"><ShieldCheck className="h-5 w-5" /></span>
              <p className="mt-4 text-sm font-bold">No dates planned yet.</p>
              <p className="mt-1 max-w-sm text-xs leading-5 text-ink-600">A chat is a good start. When you both want to meet, open the safety gate.</p>
              <Link href="/app/chats" className="btn-secondary btn-sm mt-5">Open your chats</Link>
            </div>
          )}
        </div>

        {past.length > 0 && (
          <div className="mt-10">
            <h2 className="font-display text-2xl tracking-[-0.03em]">Past dates</h2>
            <div className="mt-3 grid gap-2">
              {past.map((date) => (
                <Link key={date.id} href={`/app/dates/${date.id}`} className="flex items-center justify-between rounded-2xl border border-ink-950/10 bg-white/60 px-4 py-3 text-xs transition hover:bg-white">
                  <span className="font-semibold">{date.plan_title} <span className="font-normal text-ink-500">· with {date.other_name}</span></span>
                  <span className="text-ink-500">{formatDate(date.starts_at)}</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
