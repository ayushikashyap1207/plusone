import Link from "next/link";
import { ArrowUpRight, CalendarDays, Inbox, Send } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { RequestActions } from "@/components/request-actions";
import { requireUser } from "@/lib/auth";
import { getIncomingRequests, getOutgoingRequests } from "@/lib/queries";
import { formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function RequestsPage() {
  const user = await requireUser();
  const incoming = await getIncomingRequests(user.id);
  const outgoing = await getOutgoingRequests(user.id);

  return (
    <div>
      <div className="max-w-[720px]">
        <p className="kicker">Requests</p>
        <h1 className="display-lg mt-3">A small yes is still a yes.</h1>
        <p className="mt-4 text-sm leading-6 text-ink-600">
          Requests are notes, not applications. Accept the ones that make you want to leave the house. Decline the rest without a speech.
        </p>
      </div>

      <div className="mt-9 grid gap-6 lg:grid-cols-[1.1fr_.9fr]">
        <section>
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-3xl tracking-[-0.03em]"><Inbox className="h-5 w-5 text-coral-500" /> Waiting on you</h2>
            <span className="pill text-[10px]">{incoming.length} pending</span>
          </div>
          <div className="mt-4 grid gap-3">
            {incoming.length ? (
              incoming.map((request) => (
                <div key={request.id} className="card p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex min-w-0 gap-3">
                      <Avatar name={request.requester_name || "Guest"} photo={request.requester_photo || "sunset"} size="md" verified={Boolean(request.requester_verified)} />
                      <div className="min-w-0">
                        <p className="text-sm font-bold">{request.requester_name} <span className="font-normal text-ink-500">· {request.requester_age}</span></p>
                        <p className="mt-1 text-[11px] leading-5 text-ink-600">wants to join <span className="font-semibold text-ink-950">{request.plan_title}</span></p>
                        <p className="mt-0.5 flex items-center gap-1 text-[10px] text-ink-500"><CalendarDays className="h-3 w-3" /> {request.plan_starts_at ? formatDateTime(request.plan_starts_at) : ""}</p>
                      </div>
                    </div>
                    {!request.requester_verified ? <span className="pill text-[9px]">Unverified</span> : null}
                  </div>
                  <blockquote className="mt-4 rounded-2xl bg-paper-200/70 p-4 text-xs leading-5 text-ink-700">“{request.note}”</blockquote>
                  <div className="mt-4"><RequestActions requestId={request.id} /></div>
                </div>
              ))
            ) : (
              <div className="card flex flex-col items-center px-6 py-14 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-paper-200 text-ink-500"><Inbox className="h-5 w-5" /></span>
                <p className="mt-4 text-sm font-bold">Nothing waiting.</p>
                <p className="mt-1 max-w-xs text-xs leading-5 text-ink-600">When someone asks to join your plan, their note will show up here.</p>
                <Link href="/app/plans/new" className="btn-secondary btn-sm mt-5">Create a plan</Link>
              </div>
            )}
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-3xl tracking-[-0.03em]"><Send className="h-5 w-5 text-sage-700" /> You asked</h2>
            <span className="pill text-[10px]">{outgoing.length} sent</span>
          </div>
          <div className="mt-4 grid gap-3">
            {outgoing.length ? (
              outgoing.map((request) => (
                <Link key={request.id} href={`/app/plans/${request.plan_id}`} className="card group flex items-center gap-3 p-4 transition hover:-translate-y-0.5 hover:border-ink-950/25">
                  <Avatar name={request.host_name || "Host"} photo={request.host_photo || "ocean"} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold">{request.plan_title}</p>
                    <p className="mt-0.5 text-[10px] text-ink-500">with {request.host_name} · {request.status}</p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2 py-1 text-[9px] font-bold uppercase tracking-[0.08em] ${
                    request.status === "accepted"
                      ? "bg-sage-100 text-sage-700"
                      : request.status === "declined"
                        ? "bg-paper-200 text-ink-500"
                        : "bg-gold-100 text-[#7a5a1f]"
                  }`}>
                    {request.status}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-ink-400 transition group-hover:text-ink-950" />
                </Link>
              ))
            ) : (
              <div className="card px-5 py-10 text-center">
                <p className="text-sm font-bold">No requests yet.</p>
                <p className="mt-1 text-xs leading-5 text-ink-600">Find a plan that sounds like a good Sunday. Send a note that sounds like you.</p>
                <Link href="/app" className="btn-secondary btn-sm mt-4">Browse plans</Link>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
