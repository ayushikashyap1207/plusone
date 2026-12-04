import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  CalendarDays,
  Check,
  Clock3,
  MapPin,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";
import { Avatar } from "@/components/avatar";
import { RequestActions } from "@/components/request-actions";
import { RequestPlanForm } from "@/components/request-plan-form";
import { ReportButton } from "@/components/report-button";
import { dateTypeImage } from "@/lib/date-images";
import { requireUser } from "@/lib/auth";
import { getIncomingRequests, getPlanById, getPublicProfile } from "@/lib/queries";
import { categoryMetaFor, formatDate, formatTime, money, parsePrompts } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function PlanDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const plan = await getPlanById(id, user.id);
  if (!plan || plan.city !== user.city) notFound();

  const host = await getPublicProfile(plan.host_id);
  const prompts = host ? parsePrompts(host.prompts) : [];
  const meta = categoryMetaFor(plan.category);
  const isOwn = plan.host_id === user.id;
  const requests = isOwn ? (await getIncomingRequests(user.id)).filter((request) => request.plan_id === plan.id) : [];
  const isAccepted = plan.request_status === "accepted";

  return (
    <div>
      <Link href="/app" className="btn-ghost -ml-3 mb-6 text-xs"><ArrowLeft className="h-3.5 w-3.5" /> Back to discover</Link>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <section className="card overflow-hidden">
            <div className="relative h-48 overflow-hidden bg-paper-200 sm:h-56">
              <img src={dateTypeImage(plan.category)} alt="" className="h-full w-full object-cover" loading="lazy" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-950/35 via-transparent to-transparent" />
              <span className="absolute bottom-4 left-4 rounded-full bg-paper-50/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-ink-800 backdrop-blur">
                {meta.emoji} {meta.label}
              </span>
            </div>
            <div className={`relative overflow-hidden p-6 sm:p-8 ${meta.tint}`}>
              <span className="absolute right-5 top-4 select-none text-[120px] leading-none opacity-15">{meta.emoji}</span>
              <div className="relative">
                <div className="flex flex-wrap items-center gap-2">
                  {plan.status === "matched" && <span className="rounded-full bg-ink-950 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-paper-50">Matched</span>}
                  {plan.status === "completed" && <span className="rounded-full bg-white/70 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-ink-700">Completed</span>}
                </div>
                <h1 className="display-lg mt-5 max-w-[720px] text-balance">{plan.title}</h1>
                <p className="mt-4 max-w-[650px] text-[15px] leading-7 text-ink-700">{plan.description}</p>
              </div>
            </div>

            <div className="grid gap-4 border-b border-ink-950/10 p-6 sm:grid-cols-2 sm:p-8">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-paper-200 text-ink-700"><CalendarDays className="h-4 w-4" /></span>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-500">When</p>
                  <p className="mt-1 text-sm font-bold">{formatDate(plan.starts_at)} · {formatTime(plan.starts_at)}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-paper-200 text-ink-700"><MapPin className="h-4 w-4" /></span>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-500">Where</p>
                  <p className="mt-1 text-sm font-bold">{plan.venue}</p>
                  <p className="mt-0.5 text-[11px] text-ink-500">{plan.area}, {plan.city}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-paper-200 text-ink-700"><Wallet className="h-4 w-4" /></span>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-500">Budget</p>
                  <p className="mt-1 text-sm font-bold">{money(plan.budget)} per person</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-paper-200 text-ink-700"><Users className="h-4 w-4" /></span>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-500">Format</p>
                  <p className="mt-1 text-sm font-bold">1:1 plan</p>
                </div>
              </div>
            </div>

            <div className="p-6 sm:p-8">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-sage-700" />
                <p className="text-sm font-bold">This plan starts with safer defaults</p>
              </div>
              <div className="mt-4 grid gap-2 text-[12px] leading-5 text-ink-600 sm:grid-cols-2">
                {[
                  "Public venue only",
                  "Exact location hidden until accepted",
                  "Both people need verification before a date",
                  "Guardian and check-in required to confirm",
                ].map((line) => (
                  <span key={line} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sage-700" strokeWidth={2.5} /> {line}
                  </span>
                ))}
              </div>
            </div>
          </section>

          <section className="card p-6 sm:p-8">
            <p className="kicker">The person behind the plan</p>
            <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-start">
              <Avatar name={plan.host_name} photo={plan.host_photo} size="xl" verified={Boolean(plan.host_verified)} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-3xl tracking-[-0.03em]">{plan.host_name}</h2>
                  <span className="text-sm text-ink-500">{plan.host_age}</span>
                  {plan.host_ph_verified ? (
                    <span
                      title="eLitmus pH-verified (demo)"
                      className="inline-flex items-center gap-1 rounded-full bg-ink-950 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.08em] text-paper-50"
                    >
                      <BadgeCheck className="h-3 w-3" /> pH verified
                    </span>
                  ) : null}
                  {plan.host_verified ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-sage-100 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.08em] text-sage-700">
                      <BadgeCheck className="h-3 w-3" /> ID verified
                    </span>
                  ) : null}
                </div>
                <p className="mt-1 text-xs font-semibold text-ink-500">{host?.intent || "Dating with intention"} · {host?.area}</p>
                <p className="mt-4 max-w-[620px] text-sm leading-6 text-ink-700">{host?.bio}</p>
                <div className="mt-4"><ReportButton reportedUserId={plan.host_id} planId={plan.id} label="Report this plan" /></div>
              </div>
            </div>
            {prompts.length > 0 && (
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {prompts.slice(0, 3).map((prompt) => {
                  const [label, ...rest] = prompt.split(":");
                  return (
                    <div key={prompt} className="rounded-2xl bg-paper-200/70 p-4">
                      <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-500">{label}</p>
                      <p className="mt-2 text-[13px] leading-6 text-ink-700">{rest.join(":").trim()}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:h-fit">
          {isOwn ? (
            <div className="card p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold">Your plan</p>
                <span className="pill text-[9px]">{requests.length} waiting</span>
              </div>
              {requests.length ? (
                <div className="mt-4 grid gap-3">
                  {requests.map((request) => (
                    <div key={request.id} className="rounded-2xl border border-ink-950/10 bg-paper-50 p-4">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={request.requester_name || "Guest"} photo={request.requester_photo || "sunset"} size="sm" verified={Boolean(request.requester_verified)} />
                        <div>
                          <p className="text-xs font-bold">{request.requester_name}</p>
                          <p className="text-[10px] text-ink-500">{request.requester_age} · {request.requester_verified ? "Verified" : "Not verified"}</p>
                        </div>
                      </div>
                      <p className="mt-3 text-[13px] leading-6 text-ink-600">“{request.note}”</p>
                      <div className="mt-3"><RequestActions requestId={request.id} /></div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-[13px] leading-6 text-ink-600">No requests yet. Plans with a clear activity and a specific time get more yeses.</p>
              )}
              <Link href="/app/requests" className="btn-secondary btn-sm mt-4 w-full">View all requests</Link>
            </div>
          ) : (
            <div className="card p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold">{isAccepted ? "You’re matched" : "Join this plan"}</p>
                <span className="pill text-[9px]">{formatDate(plan.starts_at)}</span>
              </div>
              <p className="mt-2 text-[13px] leading-6 text-ink-600">
                {isAccepted
                  ? "The host accepted. Sort the details in chat, then pass the safety gate before you meet."
                  : "A request is a small yes. The host sees your note and can accept or decline."}
              </p>
              <div className="mt-4">
                <RequestPlanForm planId={plan.id} status={plan.request_status} conversationId={plan.conversation_id} planStatus={plan.status} />
              </div>
              {plan.status === "matched" && !isAccepted ? (
                <p className="mt-3 rounded-xl bg-paper-200/70 px-3 py-2 text-[11px] font-semibold text-ink-600">This plan is already matched with someone else.</p>
              ) : null}
            </div>
          )}

          <div className="rounded-[26px] border border-ink-950/10 bg-paper-200/70 p-5">
            <p className="flex items-center gap-2 text-xs font-bold"><Clock3 className="h-3.5 w-3.5" /> Before you meet</p>
            <div className="mt-3 grid gap-2 text-[11px] leading-5 text-ink-600">
              <span>Keep the first date public and time-boxed.</span>
              <span>Tell a friend where you are going.</span>
              <span>Arrange your own transport home.</span>
            </div>
            <Link href="/safety" className="mt-3 inline-flex text-[11px] font-bold text-coral-600 underline underline-offset-4">Read the safety guide</Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
