"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Loader2, Sparkles } from "lucide-react";
import { GAME_QUESTIONS } from "@/lib/game";
import { cn } from "@/lib/utils";

export function GameDeck({ initialAnswers = {} }: { initialAnswers?: Record<string, string> }) {
  const router = useRouter();
  const firstUnanswered = GAME_QUESTIONS.findIndex((question) => !initialAnswers[question.id]);
  const [index, setIndex] = useState(firstUnanswered === -1 ? 0 : firstUnanswered);
  const [answers, setAnswers] = useState<Record<string, string>>(initialAnswers);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const question = GAME_QUESTIONS[index];
  const answered = Object.keys(answers).length;
  const isLast = index === GAME_QUESTIONS.length - 1;

  function choose(value: string) {
    setAnswers((current) => ({ ...current, [question.id]: value }));
  }

  async function save() {
    if (answered < GAME_QUESTIONS.length) return;
    setPending(true);
    setError("");
    const res = await fetch("/api/game/answers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answers }),
    });
    const data = await res.json();
    setPending(false);
    if (!res.ok) {
      setError(data.error || "Could not save your deck.");
      return;
    }
    router.push("/app/play");
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-[760px]">
      <div className="mb-4 flex items-center justify-between text-[12px] font-bold text-ink-500">
        <span>Same Page deck</span>
        <span>{answered}/{GAME_QUESTIONS.length} answered</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-paper-200">
        <div className="h-full rounded-full bg-coral-500 transition-all" style={{ width: `${(answered / GAME_QUESTIONS.length) * 100}%` }} />
      </div>

      <div className="card mt-5 overflow-hidden">
        <div className="border-b border-ink-950/10 p-5 sm:p-8">
          <p className="kicker">Card {index + 1} of {GAME_QUESTIONS.length}</p>
          <h2 className="display-md mt-3">{question.prompt}</h2>
          <p className="mt-2 text-[15px] leading-6 text-ink-600">{question.helper}</p>
        </div>

        <div className="grid gap-3 p-5 sm:grid-cols-2 sm:p-8">
          {question.options.map((option) => {
            const selected = answers[question.id] === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => choose(option.value)}
                className={cn(
                  "flex items-center gap-3 rounded-2xl border p-4 text-left transition",
                  selected
                    ? "border-coral-500 bg-coral-500/10 text-ink-950 shadow-sm"
                    : "border-ink-950/10 bg-paper-50 text-ink-700 hover:border-ink-950/25 hover:bg-white",
                )}
              >
                <span className="text-2xl">{option.emoji}</span>
                <span className="flex-1 text-[15px] font-bold">{option.label}</span>
                <span className={cn("flex h-6 w-6 items-center justify-center rounded-full border", selected ? "border-coral-500 bg-coral-500 text-white" : "border-ink-950/15")}>
                  {selected ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : null}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between border-t border-ink-950/10 bg-paper-50 p-4 sm:px-8">
          <button
            type="button"
            onClick={() => setIndex((current) => Math.max(0, current - 1))}
            disabled={index === 0}
            className="btn-ghost btn-sm"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back
          </button>

          {isLast ? (
            <button type="button" onClick={save} disabled={answered < GAME_QUESTIONS.length || pending} className="btn-coral btn-sm">
              {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
              {pending ? "Saving deck" : "See my matches"}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setIndex((current) => Math.min(GAME_QUESTIONS.length - 1, current + 1))}
              disabled={!answers[question.id]}
              className="btn-primary btn-sm"
            >
              Next <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {error ? <p className="mt-3 rounded-xl bg-coral-500/10 px-3 py-2 text-xs font-semibold text-coral-600">{error}</p> : null}
      <p className="mt-4 text-center text-[11px] leading-5 text-ink-500">
        There are no right answers. This is a low-stakes way to find a better first plan, not a personality test.
      </p>
    </div>
  );
}
