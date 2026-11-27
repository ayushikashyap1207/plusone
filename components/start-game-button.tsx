"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Gamepad2, Loader2 } from "lucide-react";

export function StartGameButton({ guestId, className = "" }: { guestId: string; className?: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function start() {
    setPending(true);
    setError("");
    const res = await fetch("/api/game/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ guestId }),
    });
    const data = await res.json();
    setPending(false);
    if (!res.ok) {
      setError(data.error || "Could not start the round.");
      return;
    }
    router.push(`/app/play/${data.sessionId}`);
    router.refresh();
  }

  return (
    <div>
      <button onClick={start} disabled={pending} className={`btn-primary btn-sm ${className}`}>
        {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Gamepad2 className="h-3.5 w-3.5" />}
        {pending ? "Opening round" : "Play a guess round"}
      </button>
      {error ? <p className="mt-1 text-[10px] font-semibold text-coral-600">{error}</p> : null}
    </div>
  );
}
