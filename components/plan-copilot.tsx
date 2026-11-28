"use client";

import { useState } from "react";
import { AlertCircle, Check, Loader2, Sparkles, Wand2 } from "lucide-react";
import { dateTypeImage } from "@/lib/date-images";
import type { AiPlanIdea, AiPlanResponse } from "@/lib/ai/types";

const quickPrompts = [
  "Something creative and low pressure",
  "Books, coffee, and a quiet corner",
  "Games, pizza, and a little competition",
  "Outdoors before the city wakes up",
];

function providerLabel(provider: AiPlanResponse["provider"], fallback: boolean) {
  if (fallback || provider === "curated-fallback") return "Curated fallback";
  if (provider === "pollinations") return "AI · free tier";
  return `AI · ${provider}`;
}

export function PlanCopilot({
  area,
  budget,
  onUse,
}: {
  area: string;
  budget: string;
  onUse: (idea: AiPlanIdea) => void;
}) {
  const [prompt, setPrompt] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<AiPlanResponse | null>(null);

  function usePlan(idea: AiPlanIdea) {
    void fetch("/api/ai/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ category: idea.category, area: idea.area, budget: idea.budget }),
    });
    onUse(idea);
  }

  async function ask(value = prompt) {
    if (!value.trim()) return;
    setPrompt(value);
    setPending(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/ai/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: value.trim(),
          area: area || "Indiranagar",
          budget: Number(budget) || 500,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Copilot could not build a plan.");
        return;
      }
      setResult(data as AiPlanResponse);
    } catch {
      setError("Copilot is taking a break. Try again in a moment.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="rounded-[26px] border border-ink-950/10 bg-paper-200/70 p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-coral-600" />
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.1em] text-ink-600">Plan Copilot</p>
            <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-ink-400">AI-assisted · you choose</p>
          </div>
        </div>
        <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-bold text-ink-500">Beta</span>
      </div>

      <p className="mt-2 text-xs leading-5 text-ink-600">
        Describe the mood, budget, and neighbourhood. Copilot retrieves from a curated date catalogue and builds three public plans.
      </p>

      <div className="mt-4">
        <textarea
          className="textarea min-h-[84px] bg-white text-xs"
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          placeholder="Something creative, under ₹500, near Indiranagar, low pressure…"
          maxLength={300}
        />
        <button onClick={() => ask()} disabled={pending || !prompt.trim()} className="btn-coral btn-sm mt-2 w-full">
          {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Wand2 className="h-3.5 w-3.5" />}
          {pending ? "Building plans" : "Ask Plan Copilot"}
        </button>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {quickPrompts.map((quick) => (
          <button
            key={quick}
            type="button"
            onClick={() => ask(quick)}
            disabled={pending}
            className="rounded-full border border-ink-950/10 bg-white px-2.5 py-1.5 text-[9px] font-semibold text-ink-600 transition hover:border-ink-950/25 hover:text-ink-950"
          >
            {quick}
          </button>
        ))}
      </div>

      {error ? (
        <div className="mt-3 flex gap-2 rounded-xl bg-coral-500/10 p-3 text-[11px] leading-5 text-coral-600">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          {error}
        </div>
      ) : null}

      {pending ? (
        <div className="mt-4 grid gap-2">
          {[0, 1, 2].map((item) => (
            <div key={item} className="h-20 animate-pulse rounded-xl bg-white/70" />
          ))}
        </div>
      ) : null}

      {result && !pending ? (
        <div className="mt-4">
          <div className="flex items-center justify-between text-[10px] font-semibold text-ink-500">
            <span>{providerLabel(result.provider, result.fallback)}</span>
            <span>{(result.latencyMs / 1000).toFixed(1)}s</span>
          </div>
          <div className="mt-2 grid gap-2">
            {result.ideas.map((idea) => (
              <button
                key={idea.id}
                type="button"
                onClick={() => usePlan(idea)}
                className="group overflow-hidden rounded-xl border border-ink-950/10 bg-white text-left transition hover:-translate-y-0.5 hover:border-ink-950/25"
              >
                <div className="relative h-16 overflow-hidden bg-paper-200">
                  <img src={dateTypeImage(idea.category)} alt="" className="h-full w-full object-cover" loading="lazy" />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink-950/30 to-transparent" />
                  <span className="absolute bottom-2 left-2 rounded-full bg-paper-50/90 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-ink-800">
                    {idea.category}
                  </span>
                </div>
                <div className="p-3">
                  <p className="text-[12px] font-bold leading-5">{idea.title}</p>
                  <p className="mt-1 line-clamp-2 text-[10px] leading-5 text-ink-500">{idea.why}</p>
                  <div className="mt-1.5 flex items-center justify-between text-[10px] font-semibold text-ink-500">
                    <span>{idea.venue} · {idea.area}</span>
                    <span>{idea.budget ? `₹${idea.budget}` : "Free"}</span>
                  </div>
                  <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-coral-600">
                    <Check className="h-3 w-3" /> Use this plan
                  </span>
                </div>
              </button>
            ))}
          </div>
          <p className="mt-2 text-[10px] leading-5 text-ink-500">AI suggestions are validated against the venue catalogue. You still edit and publish the plan.</p>
        </div>
      ) : null}
    </div>
  );
}
