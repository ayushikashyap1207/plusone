"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, RefreshCw, ShieldCheck } from "lucide-react";

type DemoRole = "aarav" | "meera" | "admin";

export function DemoStart({ enabled }: { enabled: boolean }) {
  const router = useRouter();
  const [pending, setPending] = useState<DemoRole | "reset" | null>(null);
  const [error, setError] = useState("");

  async function start(role: DemoRole | "reset") {
    setPending(role);
    setError("");
    const res = await fetch("/api/demo/reset", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ loginAs: role === "reset" ? "aarav" : role }),
    });
    const data = await res.json();
    setPending(null);
    if (!res.ok) {
      setError(data.error || "Could not start the demo.");
      return;
    }
    router.push("/app");
    router.refresh();
  }

  if (!enabled) {
    return (
      <div className="rounded-[24px] border border-sand-300 bg-white p-5 shadow-card">
        <p className="text-sm font-bold">Demo mode is disabled on this deployment.</p>
        <p className="mt-2 text-xs leading-5 text-ink-600">
          Enable <code className="rounded bg-paper-200 px-1.5 py-0.5">DEMO_MODE=true</code> in Vercel, or log in with the seeded credentials:
        </p>
        <div className="mt-3 grid gap-1.5 text-xs text-ink-700">
          <span>aarav@demo.com / demo1234</span>
          <span>meera@demo.com / demo1234</span>
          <span>admin@demo.com / demo1234</span>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <button
          onClick={() => start("aarav")}
          disabled={Boolean(pending)}
          className="group flex items-center justify-between rounded-2xl border border-sand-300 bg-white p-4 text-left transition hover:-translate-y-0.5 hover:border-coral-500 hover:shadow-card disabled:opacity-60"
        >
          <span>
            <span className="block text-[11px] font-bold uppercase tracking-[0.1em] text-coral-600">Start as</span>
            <span className="mt-1 block font-display text-2xl text-ink-950">Aarav</span>
            <span className="mt-1 block text-[11px] leading-5 text-ink-500">New to Bengaluru. Looking for a plan.</span>
          </span>
          {pending === "aarav" ? <Loader2 className="h-5 w-5 animate-spin text-coral-500" /> : <ArrowRight className="h-5 w-5 text-ink-400 transition group-hover:translate-x-1 group-hover:text-coral-600" />}
        </button>
        <button
          onClick={() => start("meera")}
          disabled={Boolean(pending)}
          className="group flex items-center justify-between rounded-2xl border border-sand-300 bg-white p-4 text-left transition hover:-translate-y-0.5 hover:border-coral-500 hover:shadow-card disabled:opacity-60"
        >
          <span>
            <span className="block text-[11px] font-bold uppercase tracking-[0.1em] text-coral-600">Start as</span>
            <span className="mt-1 block font-display text-2xl text-ink-950">Meera</span>
            <span className="mt-1 block text-[11px] leading-5 text-ink-500">Host with a pottery plan. Accepts a request.</span>
          </span>
          {pending === "meera" ? <Loader2 className="h-5 w-5 animate-spin text-coral-500" /> : <ArrowRight className="h-5 w-5 text-ink-400 transition group-hover:translate-x-1 group-hover:text-coral-600" />}
        </button>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button onClick={() => start("admin")} disabled={Boolean(pending)} className="btn-secondary btn-sm">
          {pending === "admin" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ShieldCheck className="h-3.5 w-3.5" />}
          Enter trust desk
        </button>
        <button onClick={() => start("reset")} disabled={Boolean(pending)} className="btn-ghost btn-sm text-xs">
          <RefreshCw className="h-3.5 w-3.5" /> Reset demo to starting point
        </button>
      </div>
      {error ? <p className="mt-3 rounded-xl bg-coral-500/10 px-3 py-2 text-xs font-semibold text-coral-600">{error}</p> : null}
    </div>
  );
}
