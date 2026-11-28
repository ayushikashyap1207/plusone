"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarClock,
  Flag,
  Loader2,
  LockKeyhole,
  Send,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { Avatar } from "./avatar";
import { formatDate, formatTime, cn } from "@/lib/utils";
import type { Message } from "@/lib/types";

const riskyPattern = /(otp|one[- ]time password|bank account|account number|upi|transfer money|send money|home address|phone number|whatsapp|instagram|snapchat)/i;

function mergeMessages(current: Message[], incoming: Message[]) {
  const map = new Map(current.map((message) => [message.id, message]));
  for (const message of incoming) map.set(message.id, message);
  return Array.from(map.values()).sort((a, b) => a.created_at.localeCompare(b.created_at));
}

export function ChatPanel({
  conversationId,
  currentUserId,
  otherName,
  otherPhoto,
  otherVerified,
  planTitle,
  planVenue,
  planStartsAt,
  planId,
  otherId,
  initialMessages,
  dateId,
}: {
  conversationId: string;
  currentUserId: string;
  otherName: string;
  otherPhoto: string;
  otherVerified: boolean;
  planTitle: string;
  planVenue: string;
  planStartsAt: string;
  planId: string;
  otherId: string;
  initialMessages: Message[];
  dateId?: string | null;
}) {
  const router = useRouter();
  const [messages, setMessages] = useState(initialMessages);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [creatingDate, setCreatingDate] = useState(false);
  const [error, setError] = useState("");
  const [aiSafety, setAiSafety] = useState<{
    label?: string;
    severity?: string;
    risk_score?: number;
    explanation?: string;
    suggested_action?: string;
  } | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const timer = setInterval(async () => {
      const res = await fetch(`/api/conversations/${conversationId}/messages`, { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setMessages((current) => mergeMessages(current, data.messages));
    }, 3000);
    return () => clearInterval(timer);
  }, [conversationId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length]);

  const showSafetyWarning = messages.some((message) => riskyPattern.test(message.body));

  useEffect(() => {
    const last = messages[messages.length - 1];
    if (!last) {
      setAiSafety(null);
      return;
    }
    let cancelled = false;
    fetch("/api/ai/safety", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: last.body }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data?.available) return;
        setAiSafety(data.severity === "safe" || data.severity === "low" ? null : data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [messages]);

  async function send(event: React.FormEvent) {
    event.preventDefault();
    if (!text.trim()) return;
    setSending(true);
    setError("");
    const res = await fetch(`/api/conversations/${conversationId}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: text.trim() }),
    });
    const data = await res.json();
    setSending(false);
    if (!res.ok) {
      setError(data.error || "Message could not be sent.");
      return;
    }
    setMessages((current) => mergeMessages(current, data.messages));
    setText("");
  }

  async function createSafetyPlan() {
    setCreatingDate(true);
    const res = await fetch("/api/dates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conversationId }),
    });
    const data = await res.json();
    setCreatingDate(false);
    if (!res.ok) {
      setError(data.error || "Could not open the safety gate.");
      return;
    }
    router.push(`/app/dates/${data.dateId}`);
  }

  async function report() {
    const reason = window.prompt("What happened? Keep it short.", "Asked for my phone number too quickly");
    if (!reason) return;
    const res = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        reported_user_id: otherId,
        plan_id: planId,
        reason,
        details: "Reported from the conversation screen.",
      }),
    });
    if (res.ok) window.alert("Report sent to the trust desk. This demo does not contact anyone in real life.");
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
      <section className="card flex min-h-[620px] flex-col overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-ink-950/10 p-4 sm:p-5">
          <div className="flex min-w-0 items-center gap-3">
            <Avatar name={otherName} photo={otherPhoto} size="md" verified={otherVerified} />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">{otherName}</p>
              <p className="mt-0.5 flex items-center gap-1 text-[11px] text-ink-500">
                <LockKeyhole className="h-3 w-3" /> Private conversation
                <span className="mx-1 text-ink-300">·</span>
                <RefreshCw className="h-3 w-3 text-ink-400" />
                Updating every 3s
              </p>
            </div>
          </div>
          <button onClick={report} className="btn-ghost p-2 text-ink-500" title="Report this person"><Flag className="h-4 w-4" /></button>
        </div>

        <div className="flex-1 overflow-y-auto bg-paper-50/60 px-4 py-5 sm:px-6">
          <div className="mx-auto mb-5 max-w-xl rounded-2xl border border-ink-950/10 bg-white p-4">
            <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.1em] text-ink-500"><CalendarClock className="h-3.5 w-3.5" /> The plan</p>
            <Link href={`/app/plans/${planId}`} className="mt-2 block font-display text-xl tracking-[-0.02em] hover:text-coral-600">{planTitle}</Link>
            <p className="mt-1 text-[11px] text-ink-500">{planVenue} · {formatDate(planStartsAt)} · {formatTime(planStartsAt)}</p>
          </div>

          {(aiSafety || showSafetyWarning) && (
            <div className="mx-auto mb-5 max-w-xl rounded-2xl border border-gold-300 bg-gold-100 p-4">
              <p className="flex items-center gap-2 text-xs font-bold text-[#7A5A43]"><ShieldAlert className="h-4 w-4" /> Safety coach</p>
              <p className="mt-1.5 text-[12px] leading-6 text-[#7A5A43]/80">
                {aiSafety?.explanation || "Something here mentions private information or money. Do not share an OTP, bank details, your home address, or a phone number before you are ready."}
              </p>
              {aiSafety?.suggested_action ? <p className="mt-2 text-[11px] font-bold text-[#7A5A43]">{aiSafety.suggested_action}</p> : null}
              {aiSafety?.risk_score ? <p className="mt-1 text-[9px] text-[#7A5A43]/60">Risk signal: {Math.round(Number(aiSafety.risk_score) * 100)}% · human review {aiSafety.severity === "high" ? "recommended" : "available"}</p> : null}
            </div>
          )}

          <div className="mx-auto flex max-w-xl flex-col gap-3">
            {messages.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-sm font-bold">Start with the plan.</p>
                <p className="mt-1 text-xs leading-5 text-ink-500">“I’ve never made pottery. Is the point to be bad at it?” works better than “hey.”</p>
              </div>
            ) : (
              messages.map((message) => {
                const own = message.sender_id === currentUserId;
                return (
                  <div key={message.id} className={cn("flex", own ? "justify-end" : "justify-start")}>
                    <div className={cn(
                      "max-w-[82%] rounded-2xl px-4 py-3 text-[14px] leading-6",
                      own ? "rounded-br-md bg-ink-950 text-paper-50" : "rounded-bl-md border border-ink-950/10 bg-white text-ink-800",
                    )}>
                      <p>{message.body}</p>
                      <p className={cn("mt-1 text-[9px]", own ? "text-paper-200/50" : "text-ink-500")}>{formatTime(message.created_at)}</p>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={endRef} />
          </div>
        </div>

        <div className="border-t border-ink-950/10 bg-white p-3 sm:p-4">
          {error ? <p className="mb-2 text-[11px] font-semibold text-coral-600">{error}</p> : null}
          <form onSubmit={send} className="flex items-center gap-2">
            <input
              className="input h-11 rounded-full py-2.5"
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="Talk about the plan, not your résumé…"
              maxLength={1000}
            />
            <button className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-coral-500 text-white transition hover:bg-coral-600 disabled:opacity-50" disabled={sending || !text.trim()} aria-label="Send message">
              {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </button>
          </form>
          <p className="mt-2 text-center text-[10px] text-ink-500">No unsolicited photos. Report anything that feels off. The trust desk can review this conversation.</p>
        </div>
      </section>

      <aside className="space-y-4">
        <div className="rounded-[26px] border border-ink-950/10 bg-ink-950 p-5 text-paper-50">
          <p className="flex items-center gap-2 text-xs font-bold"><ShieldCheck className="h-4 w-4 text-sage-300" /> Ready to meet?</p>
          <p className="mt-2 text-[12px] leading-6 text-paper-200/65">
            The safety gate checks verification, a public venue, a guardian, and mutual confirmation before the date is locked.
          </p>
          {dateId ? (
            <Link href={`/app/dates/${dateId}`} className="btn-coral btn-sm mt-4 w-full">Open safety gate</Link>
          ) : (
            <button onClick={createSafetyPlan} disabled={creatingDate} className="btn-coral btn-sm mt-4 w-full">
              {creatingDate ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ShieldCheck className="h-3.5 w-3.5" />}
              {creatingDate ? "Opening gate" : "Start safety gate"}
            </button>
          )}
        </div>

        <div className="rounded-[26px] border border-ink-950/10 bg-paper-200/70 p-5">
          <p className="text-xs font-bold">Keep it human</p>
          <div className="mt-3 grid gap-2 text-[12px] leading-6 text-ink-600">
            <span>Don’t share an OTP, bank details, or your home address.</span>
            <span>Don’t let anyone rush you into a meeting.</span>
            <span>You can leave this chat at any time.</span>
          </div>
          <Link href="/safety" className="mt-3 inline-flex text-[11px] font-bold text-coral-600 underline underline-offset-4">Safety guide ↘</Link>
        </div>
      </aside>
    </div>
  );
}
