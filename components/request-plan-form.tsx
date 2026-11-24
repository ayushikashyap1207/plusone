"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, Send } from "lucide-react";

export function RequestPlanForm({
  planId,
  status,
  conversationId,
  planStatus,
}: {
  planId: string;
  status?: "pending" | "accepted" | "declined" | null;
  conversationId?: string | null;
  planStatus: "open" | "matched" | "completed";
}) {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  if (planStatus !== "open" && status !== "accepted") {
    return (
      <div className="rounded-[24px] border border-ink-950/10 bg-paper-200/70 p-5">
        <p className="text-sm font-bold">This plan is already matched.</p>
        <p className="mt-1 text-xs leading-5 text-ink-600">Someone else got the yes. There are other good plans in the feed.</p>
        <button onClick={() => router.push("/app")} className="btn-secondary btn-sm mt-4 w-full">Browse other plans</button>
      </div>
    );
  }

  if (status === "accepted" && conversationId) {
    return (
      <div className="rounded-[24px] border border-sage-300 bg-sage-100 p-5">
        <p className="flex items-center gap-2 text-sm font-bold text-sage-700"><Check className="h-4 w-4" /> You’re in.</p>
        <p className="mt-2 text-xs leading-5 text-sage-700/80">The plan is matched. Chat is open so you can sort the details.</p>
        <button onClick={() => router.push(`/app/chats/${conversationId}`)} className="btn-primary mt-4 w-full">Open chat</button>
      </div>
    );
  }

  if (status === "pending") {
    return (
      <div className="rounded-[24px] border border-ink-950/10 bg-paper-200/70 p-5">
        <p className="text-sm font-bold">Request sent.</p>
        <p className="mt-1 text-xs leading-5 text-ink-600">The host will see your note. If they accept, a chat opens and you can plan the details.</p>
        <div className="mt-4 flex items-center gap-2 text-[11px] font-semibold text-ink-500"><Loader2 className="h-3.5 w-3.5 animate-spin" /> Waiting for a response</div>
      </div>
    );
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    const res = await fetch(`/api/plans/${planId}/request`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ note }),
    });
    const data = await res.json();
    setPending(false);
    if (!res.ok) {
      setError(data.error || "Could not send the request.");
      return;
    }
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="rounded-[24px] border border-ink-950/10 bg-white p-5">
      <p className="text-sm font-bold">Want to join?</p>
      <p className="mt-1 text-xs leading-5 text-ink-600">Send a short note. Not a cover letter—just why this plan sounds good to you.</p>
      <textarea
        className="textarea mt-4 min-h-[92px]"
        value={note}
        onChange={(event) => setNote(event.target.value)}
        placeholder="I’ve been meaning to try this. I promise to be bad at pottery."
        maxLength={240}
        required
      />
      {error ? <p className="mt-2 text-xs font-semibold text-coral-600">{error}</p> : null}
      <button className="btn-coral mt-4 w-full" disabled={pending}>
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        {pending ? "Sending request" : "Request to join"}
      </button>
    </form>
  );
}
