"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, Send } from "lucide-react";
import { cn } from "@/lib/utils";
import type { GameQuestion } from "@/lib/game";

export function GameGuessForm({
  sessionId,
  questions,
  otherName,
  initialGuesses = {},
}: {
  sessionId: string;
  questions: GameQuestion[];
  otherName: string;
  initialGuesses?: Record<string, string>;
}) {
  const router = useRouter();
  const [guesses, setGuesses] = useState<Record<string, string>>(initialGuesses);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const complete = questions.every((question) => guesses[question.id]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!complete) return;
    setPending(true);
    setError("");
    const res = await fetch(`/api/game/sessions/${sessionId}/guess`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ guesses }),
    });
    const data = await res.json();
    setPending(false);
    if (!res.ok) {
      setError(data.error || "Could not save your guesses.");
      return;
    }
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="grid gap-4">
      <div className="rounded-2xl border border-ink-950/10 bg-paper-200/70 p-4">
        <p className="text-sm font-bold">What do you think {otherName} picked?</p>
        <p className="mt-1 text-xs leading-5 text-ink-600">Five quick guesses. You will only see the answer after both of you have played.</p>
      </div>

      {questions.map((question, index) => (
        <div key={question.id} className="card p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="kicker">Guess {index + 1}</p>
              <h2 className="mt-2 font-display text-2xl tracking-[-0.03em]">{question.prompt}</h2>
            </div>
            {guesses[question.id] ? <Check className="h-4 w-4 shrink-0 text-sage-700" /> : null}
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {question.options.map((option) => {
              const selected = guesses[question.id] === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setGuesses((current) => ({ ...current, [question.id]: option.value }))}
                  className={cn(
                    "flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-bold transition",
                    selected ? "border-coral-500 bg-coral-500/10 text-ink-950" : "border-ink-950/10 bg-paper-50 text-ink-600 hover:border-ink-950/25",
                  )}
                >
                  <span>{option.emoji}</span>{option.label}
                </button>
              );
            })}
          </div>
        </div>
      ))}

      {error ? <p className="rounded-xl bg-coral-500/10 px-3 py-2 text-xs font-semibold text-coral-600">{error}</p> : null}
      <button className="btn-coral w-full sm:w-auto" disabled={!complete || pending}>
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        {pending ? "Saving guesses" : "Send my guesses"}
      </button>
    </form>
  );
}
