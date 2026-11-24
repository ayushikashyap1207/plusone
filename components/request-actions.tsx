"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, X } from "lucide-react";

export function RequestActions({ requestId }: { requestId: string }) {
  const router = useRouter();
  const [pending, setPending] = useState<"accepted" | "declined" | null>(null);
  const [error, setError] = useState("");

  async function respond(status: "accepted" | "declined") {
    setPending(status);
    setError("");
    const res = await fetch(`/api/requests/${requestId}/respond`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Could not update the request.");
      setPending(null);
      return;
    }
    if (status === "accepted" && data.conversationId) {
      router.push(`/app/chats/${data.conversationId}`);
      router.refresh();
      return;
    }
    router.refresh();
  }

  return (
    <div>
      <div className="flex gap-2">
        <button onClick={() => respond("accepted")} disabled={Boolean(pending)} className="btn-primary btn-sm flex-1">
          {pending === "accepted" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />} Accept
        </button>
        <button onClick={() => respond("declined")} disabled={Boolean(pending)} className="btn-secondary btn-sm flex-1">
          {pending === "declined" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <X className="h-3.5 w-3.5" />} Decline
        </button>
      </div>
      {error ? <p className="mt-2 text-[11px] font-semibold text-coral-600">{error}</p> : null}
    </div>
  );
}
