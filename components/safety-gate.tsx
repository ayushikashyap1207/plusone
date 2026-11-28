"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  BadgeCheck,
  CalendarDays,
  Check,
  Clock3,
  Copy,
  ExternalLink,
  Loader2,
  MapPin,
  ShieldCheck,
  UserRoundCheck,
  Users,
} from "lucide-react";
import { Avatar } from "./avatar";
import { dateTypeImage } from "@/lib/date-images";
import { formatDate, formatTime, cn } from "@/lib/utils";
import type { DateView } from "@/lib/queries";

export function SafetyGate({
  date,
  currentUserId,
  isHost,
}: {
  date: DateView;
  currentUserId: string;
  isHost: boolean;
}) {
  const router = useRouter();
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [guardianName, setGuardianName] = useState(date.guardian_name || "");
  const [guardianContact, setGuardianContact] = useState(date.guardian_contact || "");

  const checks = [
    {
      key: "verified",
      label: "Both people are ID verified",
      detail: date.host_verified && date.guest_verified ? "Both profiles carry an ID-verified badge." : "One person still needs verification.",
      done: Boolean(date.host_verified && date.guest_verified),
      icon: BadgeCheck,
    },
    {
      key: "public",
      label: "The first date is in a public place",
      detail: date.plan_is_public ? "Café, studio, park, or another public venue." : "This plan needs a public venue.",
      done: Boolean(date.plan_is_public),
      icon: MapPin,
    },
    {
      key: "guardian",
      label: "A guardian has the plan",
      detail: date.guardian_name ? `${date.guardian_name} can see the plan and check-in status.` : "Add someone you trust before confirming.",
      done: Boolean(date.guardian_name && date.guardian_contact),
      icon: UserRoundCheck,
    },
    {
      key: "mutual",
      label: "Both people confirmed",
      detail: date.host_confirmed && date.guest_confirmed ? "You both want to do this." : "This is a mutual yes, not a one-sided plan.",
      done: Boolean(date.host_confirmed && date.guest_confirmed),
      icon: Users,
    },
  ];

  const complete = Boolean(date.safety_complete);
  const ownConfirmed = isHost ? Boolean(date.host_confirmed) : Boolean(date.guest_confirmed);
  const otherConfirmed = isHost ? Boolean(date.guest_confirmed) : Boolean(date.host_confirmed);

  async function act(body: Record<string, unknown>, key: string) {
    setPending(key);
    setError("");
    const res = await fetch(`/api/dates/${date.id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    setPending(null);
    if (!res.ok) {
      setError(data.error || "That action could not be completed.");
      return;
    }
    router.refresh();
  }

  async function copyGuardianLink() {
    const link = `${window.location.origin}/guardian/${date.guardian_token}`;
    await navigator.clipboard.writeText(link);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className="space-y-5">
        <section className={cn("overflow-hidden rounded-[28px] border p-6 sm:p-8", complete ? "border-sage-300 bg-sage-100" : "border-ink-950/10 bg-white shadow-card")}>
          <div className="-mx-6 -mt-6 mb-6 h-36 overflow-hidden sm:-mx-8 sm:-mt-8">
            <img src={dateTypeImage(date.plan_category)} alt="" className="h-full w-full object-cover" loading="lazy" />
          </div>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="kicker">{complete ? "You’re cleared to meet" : "Before you meet"}</p>
              <h1 className="display-lg mt-3 max-w-[650px] text-balance">{date.plan_title}</h1>
              <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-ink-600">
                <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" /> {date.venue} · {date.plan_area}</span>
                <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5" /> {formatDate(date.starts_at)} · {formatTime(date.starts_at)}</span>
              </p>
            </div>
            <div className="flex -space-x-2">
              <Avatar name={date.host_name} photo={date.host_photo} size="md" verified={Boolean(date.host_verified)} />
              <Avatar name={date.guest_name} photo={date.guest_photo} size="md" verified={Boolean(date.guest_verified)} />
            </div>
          </div>
          <div className="mt-6 flex items-center gap-2">
            <div className={cn("h-2 flex-1 overflow-hidden rounded-full", complete ? "bg-sage-300" : "bg-paper-200")}>
              <div className={cn("h-full rounded-full transition-all", complete ? "w-full bg-sage-700" : "bg-coral-500")} style={{ width: `${(checks.filter((check) => check.done).length / checks.length) * 100}%` }} />
            </div>
            <span className="text-[10px] font-bold text-ink-500">{checks.filter((check) => check.done).length}/4</span>
          </div>
        </section>

        <section className="card p-6 sm:p-8">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="kicker">The safety gate</p>
              <h2 className="display-md mt-2">Four checks. No shortcut.</h2>
            </div>
            <span className={cn("rounded-full px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.08em]", complete ? "bg-sage-100 text-sage-700" : "bg-gold-100 text-[#7A5A43]")}>
              {complete ? "Complete" : "In progress"}
            </span>
          </div>

          <div className="mt-6 divide-y divide-ink-950/10">
            {checks.map((check) => (
              <div key={check.key} className="flex items-start gap-3 py-4 first:pt-0 last:pb-0">
                <span className={cn("mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full", check.done ? "bg-sage-700 text-white" : "bg-paper-200 text-ink-500")}>
                  {check.done ? <Check className="h-4 w-4" strokeWidth={3} /> : <check.icon className="h-4 w-4" />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className={cn("text-sm font-bold", check.done ? "text-ink-950" : "text-ink-700")}>{check.label}</p>
                  <p className="mt-0.5 text-[11px] leading-5 text-ink-500">{check.detail}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 grid gap-4 rounded-2xl bg-paper-200/70 p-4 sm:grid-cols-2">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-ink-500">Your confirmation</p>
              {ownConfirmed ? (
                <p className="mt-2 flex items-center gap-1.5 text-sm font-bold text-sage-700"><Check className="h-4 w-4" /> You’re in</p>
              ) : (
                <button
                  onClick={() => act({ action: "confirm" }, "confirm")}
                  disabled={Boolean(pending)}
                  className="btn-primary btn-sm mt-2"
                >
                  {pending === "confirm" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
                  I’m in
                </button>
              )}
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-ink-500">Their confirmation</p>
              <p className="mt-2 flex items-center gap-1.5 text-sm font-bold text-ink-700">
                {otherConfirmed ? <><Check className="h-4 w-4 text-sage-700" /> Confirmed</> : <><Clock3 className="h-4 w-4 text-ink-500" /> Waiting</>}
              </p>
            </div>
          </div>

          {!date.guardian_name ? (
            <div className="mt-6 rounded-2xl border border-ink-950/10 p-4">
              <p className="text-xs font-bold">Add a guardian</p>
              <p className="mt-1 text-[11px] leading-5 text-ink-500">A friend, roommate, or sibling who gets the plan details and check-in status. No live location tracking. Share the link after saving.</p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <input className="input" placeholder="Their name" value={guardianName} onChange={(event) => setGuardianName(event.target.value)} />
                <input className="input" placeholder="Email or phone" value={guardianContact} onChange={(event) => setGuardianContact(event.target.value)} />
              </div>
              <button
                onClick={() => act({ action: "guardian", name: guardianName, contact: guardianContact }, "guardian")}
                disabled={Boolean(pending) || !guardianName.trim() || !guardianContact.trim()}
                className="btn-secondary btn-sm mt-3"
              >
                {pending === "guardian" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <UserRoundCheck className="h-3.5 w-3.5" />}
                Save guardian
              </button>
            </div>
          ) : (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-sage-100 p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-sage-700">
                <UserRoundCheck className="h-4 w-4" /> Guardian: {date.guardian_name}
              </div>
              <button onClick={copyGuardianLink} className="btn-secondary btn-sm">
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied" : "Copy guardian link"}
              </button>
            </div>
          )}

          {error ? <p className="mt-4 rounded-xl bg-coral-500/10 px-3 py-2 text-xs font-semibold text-coral-600">{error}</p> : null}
        </section>

        {complete && (
          <section className="card p-6 sm:p-8">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-sage-700" />
              <h2 className="font-display text-3xl tracking-[-0.03em]">The date</h2>
            </div>
            <p className="mt-2 text-sm leading-6 text-ink-600">Keep the first one public and time-boxed. Arrange your own transport. Tell your guardian when you arrive and when you leave.</p>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-ink-950/10 p-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-ink-500">Arrival</p>
                <p className="mt-2 text-sm font-bold">{date.checkin === "not_started" ? "Not checked in yet" : date.checkin === "arrived" ? "You’re here" : "You’re safe"}</p>
                <div className="mt-3 flex gap-2">
                  <button onClick={() => act({ action: "checkin", status: "arrived" }, "arrived")} className="btn-secondary btn-sm flex-1">I’m here</button>
                  <button onClick={() => act({ action: "checkin", status: "safe" }, "safe")} className="btn-primary btn-sm flex-1">I’m safe</button>
                </div>
              </div>
              <div className="rounded-2xl border border-ink-950/10 p-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-ink-500">After the date</p>
                <p className="mt-2 text-sm font-bold">{date.host_meet_again !== null && date.guest_meet_again !== null ? date.host_meet_again && date.guest_meet_again ? "You both want a second date." : "One of you wants to leave it here." : "Private, mutual feedback"}</p>
                <div className="mt-3 flex gap-2">
                  <button onClick={() => act({ action: "feedback", meetAgain: true }, "again")} className="btn-secondary btn-sm flex-1">Meet again</button>
                  <button onClick={() => act({ action: "feedback", meetAgain: false }, "no-again")} className="btn-secondary btn-sm flex-1">Not for me</button>
                </div>
              </div>
            </div>
          </section>
        )}
      </div>

      <aside className="space-y-4">
        <div className="card p-5">
          <p className="text-xs font-bold">The people</p>
          <div className="mt-4 grid gap-3">
            {[date.host_name, date.guest_name].map((name, index) => (
              <div key={name} className="flex items-center gap-3">
                <Avatar name={name} photo={index === 0 ? date.host_photo : date.guest_photo} size="sm" verified={Boolean(index === 0 ? date.host_verified : date.guest_verified)} />
                <div>
                  <p className="text-xs font-bold">{name}</p>
                  <p className="text-[10px] text-ink-500">{index === 0 ? "Host" : "Guest"} · {index === 0 ? (date.host_verified ? "ID verified" : "Not verified") : (date.guest_verified ? "ID verified" : "Not verified")}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[26px] border border-ink-950/10 bg-ink-950 p-5 text-paper-50">
          <p className="flex items-center gap-2 text-xs font-bold"><ShieldCheck className="h-4 w-4 text-sage-300" /> What this is not</p>
          <p className="mt-2 text-[11px] leading-5 text-paper-200/65">
            The gate reduces risk; it does not guarantee safety or replace a background check. Trust your instincts. Leave if something feels wrong.
          </p>
          <Link href="/safety" className="mt-3 inline-flex items-center gap-1 text-[10px] font-bold text-sage-300 underline underline-offset-4">
            Read the safety guide <ExternalLink className="h-3 w-3" />
          </Link>
        </div>

        <div className="rounded-[26px] border border-ink-950/10 bg-paper-200/70 p-5">
          <p className="text-xs font-bold">Demo note</p>
          <p className="mt-2 text-[11px] leading-5 text-ink-600">Use the demo switcher to log in as the other person and confirm their side. No real emails or messages are sent.</p>
        </div>
      </aside>
    </div>
  );
}
