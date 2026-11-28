import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, Clock3, Gamepad2, Sparkles } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { GameGuessForm } from "@/components/game-guess-form";
import { GamePlanCard } from "@/components/game-plan-card";
import { requireUser } from "@/lib/auth";
import { getGameSessionView } from "@/lib/game-queries";

export const dynamic = "force-dynamic";

export default async function GameRoundPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const session = await getGameSessionView(id, user.id);
  if (!session) notFound();

  return (
    <div>
      <Link href="/app/play" className="btn-ghost -ml-3 mb-4 text-xs"><ArrowLeft className="h-3.5 w-3.5" /> Back to Same Page</Link>

      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div className="flex items-center gap-3">
          <Avatar name={session.otherName} photo={session.otherPhoto} size="lg" verified={Boolean(session.otherVerified)} />
          <div>
            <p className="kicker">A Same Page round</p>
            <h1 className="display-md mt-1">You + {session.otherName}</h1>
            <p className="mt-1 text-[11px] font-semibold text-ink-500">{session.otherArea} · Guess each other’s answers</p>
          </div>
        </div>
        <span className="pill self-start text-[10px]"><Gamepad2 className="h-3.5 w-3.5" /> {session.complete ? "Round complete" : session.waiting ? "Waiting" : "Your turn"}</span>
      </div>

      {session.needsGuess && !session.complete && (
        <div className="mt-7">
          <GameGuessForm sessionId={session.id} questions={session.questions} otherName={session.otherName} initialGuesses={session.myGuesses} />
        </div>
      )}

      {session.waiting && !session.complete && (
        <div className="card mt-7 flex flex-col items-center px-6 py-16 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gold-100 text-[#7A5A43]"><Clock3 className="h-6 w-6" /></span>
          <h2 className="mt-5 display-md">Your guesses are in.</h2>
          <p className="mt-2 max-w-md text-sm leading-6 text-ink-600">
            Waiting for {session.otherName} to finish their five guesses. Switch to their demo account to complete the round, or check back later.
          </p>
          <Link href="/app/play" className="btn-secondary btn-sm mt-5">Back to Same Page</Link>
        </div>
      )}

      {session.complete && (
        <div className="mt-7 grid gap-5 lg:grid-cols-[1fr_320px]">
          <div className="space-y-5">
            <section className="card p-6 sm:p-8">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="kicker">The reveal</p>
                  <h2 className="display-md mt-2">How well did you guess?</h2>
                </div>
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-sage-100 text-sage-700"><Sparkles className="h-5 w-5" /></span>
              </div>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl bg-paper-200/70 p-4">
                  <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-ink-500">You guessed {session.otherName}</p>
                  <p className="mt-2 font-display text-4xl">{session.myCorrect}/5</p>
                </div>
                <div className="rounded-2xl bg-paper-200/70 p-4">
                  <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-ink-500">{session.otherName} guessed you</p>
                  <p className="mt-2 font-display text-4xl">{session.otherCorrect}/5</p>
                </div>
              </div>
              <div className="mt-6">
                <p className="kicker">You’re on the same page about</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {session.shared.slice(0, 8).map((signal) => (
                    <span key={`${signal.questionId}-${signal.option}`} className="rounded-full bg-sage-100 px-3 py-1.5 text-[10px] font-semibold text-sage-700">
                      <Check className="mr-1 inline h-3 w-3" />{signal.label}
                    </span>
                  ))}
                </div>
              </div>
            </section>

            <section>
              <p className="kicker">Make it a date</p>
              <h2 className="mt-2 font-display text-3xl tracking-[-0.03em]">Pick a plan you both just described.</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {session.planIdeas.map((idea) => <GamePlanCard key={idea.id} idea={idea} />)}
              </div>
            </section>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-24 lg:h-fit">
            <div className="card p-5">
              <p className="text-xs font-bold">What now?</p>
              <div className="mt-3 grid gap-3 text-[11px] leading-5 text-ink-600">
                <span className="flex gap-2"><span className="font-bold text-ink-950">1.</span> Pick a plan idea and publish it.</span>
                <span className="flex gap-2"><span className="font-bold text-ink-950">2.</span> Invite {session.otherName} through the normal request flow.</span>
                <span className="flex gap-2"><span className="font-bold text-ink-950">3.</span> Chat, pass the safety gate, and meet.</span>
              </div>
              <Link href="/app/play" className="btn-primary btn-sm mt-4 w-full">Find another round</Link>
            </div>
            <div className="rounded-[26px] border border-ink-950/10 bg-ink-950 p-5 text-paper-50">
              <p className="flex items-center gap-2 text-xs font-bold"><Gamepad2 className="h-4 w-4 text-sage-300" /> A game, not a guarantee</p>
              <p className="mt-2 text-[11px] leading-5 text-paper-200/65">
                Guessing answers is a fun opener. It is not a compatibility score, a background check, or a reason to skip the safety gate.
              </p>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
