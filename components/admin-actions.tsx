"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, RotateCcw, ShieldOff } from "lucide-react";

export function VerifyUserButton({ userId, status }: { userId: string; status: string }) {
  const router = useRouter();
  const [pending, setPending] = useState<string | null>(null);

  async function update(next: "verified" | "unverified") {
    setPending(next);
    await fetch("/api/admin/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, status: next }),
    });
    setPending(null);
    router.refresh();
  }

  return (
    <div className="flex gap-2">
      {status !== "verified" ? (
        <button onClick={() => update("verified")} disabled={Boolean(pending)} className="btn-primary btn-sm">
          {pending === "verified" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />} Verify
        </button>
      ) : (
        <button onClick={() => update("unverified")} disabled={Boolean(pending)} className="btn-secondary btn-sm">
          {pending === "unverified" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RotateCcw className="h-3.5 w-3.5" />} Unverify
        </button>
      )}
    </div>
  );
}

export function ReportAction({ reportId, status }: { reportId: string; status: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function toggle() {
    setPending(true);
    await fetch("/api/admin/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reportId, status: status === "open" ? "resolved" : "open" }),
    });
    setPending(false);
    router.refresh();
  }

  return (
    <button onClick={toggle} disabled={pending} className="btn-secondary btn-sm">
      {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
      {status === "open" ? "Mark resolved" : "Reopen"}
    </button>
  );
}

export function SuspendButton({ userId, suspended, disabled }: { userId: string; suspended: boolean; disabled?: boolean }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function toggle() {
    const message = suspended
      ? "Restore this account? They will need verification again."
      : "Suspend this account, remove verification, and block sign-in? This is a demo action.";
    if (!window.confirm(message)) return;
    setPending(true);
    await fetch("/api/admin/suspend", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, suspended: !suspended }),
    });
    setPending(false);
    router.refresh();
  }

  return (
    <button onClick={toggle} disabled={pending || disabled} className="btn-ghost p-2 text-ink-500 hover:text-coral-600" title={suspended ? "Restore account" : "Suspend account"}>
      {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : suspended ? <RotateCcw className="h-3.5 w-3.5" /> : <ShieldOff className="h-3.5 w-3.5" />}
    </button>
  );
}
