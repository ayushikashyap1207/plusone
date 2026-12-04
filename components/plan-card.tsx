import Link from "next/link";
import { ArrowUpRight, CalendarDays, MessageCircle, MapPin, Users } from "lucide-react";
import { Avatar } from "./avatar";
import { dateTypeImage } from "@/lib/date-images";
import { categoryMetaFor, formatDate, formatTime, money } from "@/lib/utils";
import type { PlanWithHost } from "@/lib/types";

export function PlanCard({ plan, index = 0 }: { plan: PlanWithHost; index?: number }) {
  const meta = categoryMetaFor(plan.category);
  const status = plan.request_status;

  return (
    <Link
      href={`/app/plans/${plan.id}`}
      className="group card relative flex h-full flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:border-ink-950/25 hover:shadow-lift"
      style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
    >
      <div className="relative h-40 overflow-hidden bg-paper-200">
        <img
          src={dateTypeImage(plan.category)}
          alt=""
          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950/35 via-transparent to-ink-950/5" />
        <div className="absolute left-3 top-3 flex items-center gap-2">
          <span className="rounded-full bg-paper-50/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-ink-800 backdrop-blur">
            {meta.emoji} {meta.label}
          </span>
          {plan.host_ph_verified ? (
            <span
              title="eLitmus pH-verified (demo)"
              className="rounded-full bg-ink-950 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-paper-50"
            >
              pH verified
            </span>
          ) : plan.host_verified ? (
            <span className="rounded-full bg-sage-700 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-white">
              Verified
            </span>
          ) : null}
        </div>
        <span className="absolute right-3 top-3 rounded-full bg-paper-50/90 px-2.5 py-1 text-[10px] font-bold text-ink-950 backdrop-blur">
          {money(plan.budget)}
        </span>
        <div className="absolute bottom-3 left-3 flex items-center gap-1.5 text-[11px] font-semibold text-paper-50/90">
          <CalendarDays className="h-3.5 w-3.5" /> {formatDate(plan.starts_at)} · {formatTime(plan.starts_at)}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-[24px] leading-[1.08] tracking-[-0.03em] text-ink-950">{plan.title}</h3>
        <p className="mt-2 line-clamp-3 text-[14px] leading-6 text-ink-600">{plan.description}</p>

        <div className="mt-4 flex flex-wrap gap-x-3 gap-y-2 text-[12px] font-semibold text-ink-600">
          <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" />{plan.area}</span>
          <span className="inline-flex items-center gap-1.5"><Users className="h-3.5 w-3.5" />1:1</span>
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-ink-950/10 pt-4">
          <span className="flex min-w-0 items-center gap-2">
            <Avatar name={plan.host_name} photo={plan.host_photo} size="xs" verified={Boolean(plan.host_verified)} />
            <span className="truncate text-[12px] font-semibold text-ink-700">
              {plan.host_name} <span className="font-normal text-ink-500">· {plan.host_age}</span>
            </span>
          </span>
          <span className="flex shrink-0 items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.06em] text-ink-500 transition group-hover:text-coral-600">
            {status === "pending" ? (
              <>Request sent</>
            ) : status === "accepted" ? (
              <><MessageCircle className="h-3.5 w-3.5" /> Chat open</>
            ) : (
              <>View plan <ArrowUpRight className="h-3.5 w-3.5" /></>
            )}
          </span>
        </div>
      </div>
    </Link>
  );
}
