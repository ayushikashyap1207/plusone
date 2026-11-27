import { notFound } from "next/navigation";
import { CalendarDays, Check, Clock3, MapPin, ShieldCheck, UserRoundCheck } from "lucide-react";
import { Brand } from "@/components/brand";
import { Avatar } from "@/components/avatar";
import { getGuardianDate } from "@/lib/queries";
import { formatDate, formatTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function GuardianPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const date = await getGuardianDate(token);
  if (!date) notFound();

  return (
    <main className="heart-background min-h-screen px-5 py-8 sm:py-14">
      <div className="mx-auto max-w-[720px]">
        <div className="flex items-center justify-between">
          <Brand />
          <span className="pill text-[10px]"><ShieldCheck className="h-3.5 w-3.5 text-sage-700" /> Guardian view</span>
        </div>

        <div className="mt-8 rounded-[32px] border border-ink-950/10 bg-white p-6 shadow-card sm:p-9">
          <p className="kicker">A shared safety plan</p>
          <h1 className="display-lg mt-3 text-balance">{date.plan_title}</h1>
          <p className="mt-3 text-sm leading-6 text-ink-600">
            Someone shared this date plan with you so you know where they are and when to expect a check-in. This link is read-only.
          </p>

          <div className="mt-7 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-paper-200/70 p-4">
              <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-ink-500"><CalendarDays className="h-3.5 w-3.5" /> When</p>
              <p className="mt-2 text-sm font-bold">{formatDate(date.starts_at)} · {formatTime(date.starts_at)}</p>
            </div>
            <div className="rounded-2xl bg-paper-200/70 p-4">
              <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-ink-500"><MapPin className="h-3.5 w-3.5" /> Where</p>
              <p className="mt-2 text-sm font-bold">{date.venue}</p>
              <p className="mt-0.5 text-[11px] text-ink-500">{date.plan_area}</p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-5 rounded-2xl border border-ink-950/10 p-4">
            <div className="flex items-center gap-3">
              <Avatar name={date.host_name} photo={date.host_photo} size="md" verified={Boolean(date.host_verified)} />
              <div>
                <p className="text-xs font-bold">{date.host_name}</p>
                <p className="text-[10px] text-ink-500">Host · {date.host_verified ? "ID verified" : "Not verified"}</p>
              </div>
            </div>
            <div className="hidden h-8 w-px bg-ink-950/10 sm:block" />
            <div className="flex items-center gap-3">
              <Avatar name={date.guest_name} photo={date.guest_photo} size="md" verified={Boolean(date.guest_verified)} />
              <div>
                <p className="text-xs font-bold">{date.guest_name}</p>
                <p className="text-[10px] text-ink-500">Guest · {date.guest_verified ? "ID verified" : "Not verified"}</p>
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-2xl bg-sage-100 p-4">
            <p className="flex items-center gap-2 text-sm font-bold text-sage-700"><Check className="h-4 w-4" /> Safety gate complete</p>
            <div className="mt-2 grid gap-1.5 text-[11px] leading-5 text-sage-700/80">
              <span className="flex items-center gap-2"><Check className="h-3.5 w-3.5" /> Both profiles ID verified</span>
              <span className="flex items-center gap-2"><Check className="h-3.5 w-3.5" /> Public venue</span>
              <span className="flex items-center gap-2"><UserRoundCheck className="h-3.5 w-3.5" /> Guardian in the loop</span>
              <span className="flex items-center gap-2"><Check className="h-3.5 w-3.5" /> Both people confirmed</span>
            </div>
          </div>

          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-ink-950/10 p-4">
            <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-ink-500" />
            <div>
              <p className="text-xs font-bold">Check-in status: {date.checkin === "not_started" ? "Not checked in yet" : date.checkin === "arrived" ? "Arrived" : "Safe"}</p>
              <p className="mt-1 text-[11px] leading-5 text-ink-500">In a real product, you would receive a check-in update here. This is a demo with fictional data.</p>
            </div>
          </div>
        </div>

        <p className="mt-6 text-center text-[10px] leading-5 text-ink-500">
          This is a demo safety page. It does not contact emergency services. If someone is in immediate danger, call local emergency services.
        </p>
      </div>
    </main>
  );
}
