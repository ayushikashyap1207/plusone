import Link from "next/link";
import { ArrowUpRight, CalendarDays, MessageCircle, MapPin, Users } from "lucide-react";
import { Avatar } from "./avatar";
import { categoryMetaFor, formatDate, formatTime, money } from "@/lib/utils";
import type { PlanWithHost } from "@/lib/types";

export function PlanCard({ plan, index = 0 }: { plan: PlanWithHost; index?: number }) {
  const meta = categoryMetaFor(plan.category);
  const status = plan.request_status;

  return (
    <Link
      href={`/app/plans/${plan.id}`}
      className="group card relative flex h-full flex-col overflow-hidden p-5 transition duration-300 hover:-translate-y-1 hover:border-ink-950/25 hover:shadow-lift"
      style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
    >
      <div className="flex items-start justify-between gap-3">
        <span className={`flex h-12 w-12 items-center justify-center rounded-2xl text-2xl ${meta.tint}`}>
          {meta.emoji}
        </span>
        <div className="flex items-center gap-2">
          {plan.host_verified ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-sage-100 px-2 py-1 text-[9px] font-bold uppercase tracking-[0.08em] text-sage-700">
              <span className="h-1 w-1 rounded-full bg-sage-700" /> Verified
            </span>
          ) : null}
          <span className="pill text-[10px]">{money(plan.budget)}</span>
        </div>
      </div>

      <div className="mt-5 flex-1">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-500">{meta.label}</p>
        <h3 className="mt-2 font-display text-[24px] leading-[1.08] tracking-[-0.03em] text-ink-950">{plan.title}</h3>
        <p className="mt-3 line-clamp-3 text-[13px] leading-5 text-ink-600">{plan.description}</p>
      </div>

      <div className="mt-5 flex flex-wrap gap-x-3 gap-y-2 text-[11px] font-semibold text-ink-600">
        <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" />{plan.area}</span>
        <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5" />{formatDate(plan.starts_at)} · {formatTime(plan.starts_at)}</span>
        <span className="inline-flex items-center gap-1.5"><Users className="h-3.5 w-3.5" />1:1</span>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-ink-950/10 pt-4">
        <span className="flex min-w-0 items-center gap-2">
          <Avatar name={plan.host_name} photo={plan.host_photo} size="xs" verified={Boolean(plan.host_verified)} />
          <span className="truncate text-[11px] font-semibold text-ink-700">
            {plan.host_name} <span className="font-normal text-ink-500">· {plan.host_age}</span>
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.06em] text-ink-500 transition group-hover:text-coral-600">
          {status === "pending" ? (
            <>Request sent</>
          ) : status === "accepted" ? (
            <><MessageCircle className="h-3.5 w-3.5" /> Chat open</>
          ) : (
            <>View plan <ArrowUpRight className="h-3.5 w-3.5" /></>
          )}
        </span>
      </div>
    </Link>
  );
}
