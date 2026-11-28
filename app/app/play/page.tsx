import Link from "next/link";
import { ArrowRight, Gamepad2, RefreshCw, Sparkles, Users } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { GameDeck } from "@/components/game-deck";
import { GameMatchCard } from "@/components/game-match-card";
import { requireUser } from "@/lib/auth";
import { gameAnswerLabels } from "@/lib/game";
import { getGameAnswers, getGameMatches, getGameSessions, GUESS_COUNT } from "@/lib/game-queries";

export const dynamic = "force-dynamic";

export default async function PlayPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>;
}) {
  const params = await searchParams;
  const user = await requireUser();
  const answers = await getGameAnswers(user.id);
  const answered = Object.keys(answers).length;
  const hasDeck = answered >= 6;
  const editing = params.edit === "1";
  const sessions = await getGameSessions(user.id);
  const matches = hasDeck ? await getGameMatches(user) : [];
  const vibe = gameAnswerLabels(answers).slice(0, 5);

  if (!hasDeck || editing) {
    return (
      <div>
        <div className="mb-7 max-w-[760px]">
          <p className="kicker">Same Page</p>
          <h1 className="display-lg mt-3">A little game. A better first plan.</h1>
          <p className="mt-4 text-sm leading-6 text-ink-600">
            No personality score. No right answers. Answer ten low-stakes cards, then see who is on the same page and what you could do together.
          </p>
        </div>
        <GameDeck initialAnswers={answers} />
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div className="max-w-[700px]">
          <p className="kicker">Same Page</p>
          <h1 className="display-lg mt-3">Answer silly questions. Find a real plan.</h1>
          <p className="mt-4 text-sm leading-6 text-ink-600">
            You are on the same page with people who want the same kind of Sunday. The game is the opener. The plan is the point.
          </p>
        </div>
        <Link href="/app/play?edit=1" className="btn-secondary btn-sm shrink-0">
          <RefreshCw className="h-3.5 w-3.5" /> Retake my deck
        </Link>
      </div>

      <section className="mt-7 rounded-[26px] border border-ink-950/10 bg-ink-950 p-5 text-paper-50 sm:p-6">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="kicker text-paper-300/60">Your vibe card</p>
            <p className="mt-2 max-w-[650px] font-display text-2xl leading-tight tracking-[-0.02em] sm:text-3xl">
              You’re a {vibe.slice(0, 3).map((signal) => signal.label.toLowerCase()).join(" · ")} person.
            </p>
          </div>
          <div className="flex shrink-0 -space-x-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-coral-500 text-sm font-bold text-white">You</span>
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-paper-50/20 bg-paper-50/10 text-xs"><Sparkles className="h-4 w-4 text-sage-300" /></span>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {vibe.map((signal) => (
            <span key={signal.questionId} className="rounded-full border border-paper-50/15 bg-paper-50/[0.06] px-3 py-1.5 text-[10px] font-semibold text-paper-100">
              {signal.label}
            </span>
          ))}
        </div>
      </section>

      {sessions.length > 0 && (
        <section className="mt-9">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-3xl tracking-[-0.03em]"><Gamepad2 className="h-5 w-5 text-coral-500" /> Guess rounds</h2>
            <span className="pill text-[10px]">{sessions.length} round{sessions.length === 1 ? "" : "s"}</span>
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {sessions.map((session) => {
              const complete = session.my_guesses >= GUESS_COUNT && session.other_guesses >= GUESS_COUNT;
              const waiting = session.my_guesses >= GUESS_COUNT && session.other_guesses < GUESS_COUNT;
              return (
                <Link key={session.id} href={`/app/play/${session.id}`} className="card group flex items-center gap-3 p-4 transition hover:-translate-y-0.5 hover:border-ink-950/25">
                  <Avatar name={session.other_name} photo={session.other_photo} size="sm" verified={Boolean(session.other_verified)} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold">{session.other_name}</p>
                    <p className="mt-0.5 text-[10px] text-ink-500">
                      {complete ? "Reveal ready" : waiting ? "Waiting for their guesses" : "Your turn to guess"}
                    </p>
                  </div>
                  <span className={`rounded-full px-2 py-1 text-[9px] font-bold uppercase tracking-[0.08em] ${complete ? "bg-sage-100 text-sage-700" : waiting ? "bg-gold-100 text-[#7A5A43]" : "bg-coral-500/10 text-coral-600"}`}>
                    {complete ? "Reveal" : waiting ? "Waiting" : "Play"}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-ink-400 transition group-hover:text-coral-600" />
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <section className="mt-9">
        <div className="flex items-center justify-between">
          <div>
            <p className="kicker">People on your page</p>
            <h2 className="mt-2 font-display text-3xl tracking-[-0.03em]">Start with what you share.</h2>
          </div>
          <span className="hidden items-center gap-1.5 text-[11px] font-semibold text-ink-500 sm:flex"><Users className="h-3.5 w-3.5" /> {matches.length} people</span>
        </div>

        {matches.length ? (
          <div className="mt-4 grid gap-4">
            {matches.map((match) => <GameMatchCard key={match.id} match={match} />)}
          </div>
        ) : (
          <div className="card mt-4 flex flex-col items-center px-6 py-14 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-coral-500/10 text-coral-600"><Sparkles className="h-5 w-5" /></span>
            <p className="mt-4 text-sm font-bold">No same-page profiles yet.</p>
            <p className="mt-1 max-w-sm text-xs leading-5 text-ink-600">As more people answer their decks in your city, they will show up here.</p>
            <Link href="/app/play?edit=1" className="btn-secondary btn-sm mt-5">Change my answers</Link>
          </div>
        )}
      </section>

      <div className="mt-8 rounded-[26px] border border-ink-950/10 bg-paper-200/70 p-5">
        <p className="flex items-center gap-2 text-xs font-bold"><ShieldIcon /> A game is not a safety guarantee</p>
        <p className="mt-2 max-w-[760px] text-[11px] leading-5 text-ink-600">
          Shared answers are a conversation starter, not a compatibility score or a background check. The safety gate still applies before any first date.
        </p>
      </div>
    </div>
  );
}

function ShieldIcon() {
  return <span className="flex h-5 w-5 items-center justify-center rounded-full bg-sage-100 text-[10px] text-sage-700">✓</span>;
}
