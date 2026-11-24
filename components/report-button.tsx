"use client";

import { useState } from "react";
import { Flag, Loader2 } from "lucide-react";

export function ReportButton({
  reportedUserId,
  planId,
  label = "Report",
}: {
  reportedUserId: string;
  planId?: string;
  label?: string;
}) {
  const [pending, setPending] = useState(false);

  async function report() {
    const reason = window.prompt("What feels off? Keep it short.", "I want the trust desk to review this.");
    if (!reason) return;
    setPending(true);
    const res = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        reported_user_id: reportedUserId,
        plan_id: planId,
        reason,
        details: "Reported from the plan page.",
      }),
    });
    setPending(false);
    if (res.ok) {
      window.alert("Report sent to the trust desk. This demo does not contact anyone in real life.");
    }
  }

  return (
    <button onClick={report} disabled={pending} className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-ink-500 transition hover:text-coral-600">
      {pending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Flag className="h-3 w-3" />}
      {label}
    </button>
  );
}
