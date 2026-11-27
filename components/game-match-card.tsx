import { Avatar } from "./avatar";
import { GamePlanCard } from "./game-plan-card";
import { StartGameButton } from "./start-game-button";
import type { GameMatch } from "@/lib/game-queries";

export function GameMatchCard({ match }: { match: GameMatch }) {
  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex gap-3">
          <Avatar name={match.name} photo={match.photo} size="lg" verified={Boolean(match.verified)} />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-3xl tracking-[-0.035em]">{match.name}</h3>
              <span className="text-sm text-ink-500">{match.age}</span>
            </div>
            <p className="mt-1 text-[11px] font-semibold text-ink-500">{match.intent} · {match.area}</p>
            <p className="mt-2 inline-flex rounded-full bg-sage-100 px-2.5 py-1 text-[10px] font-bold text-sage-700">
              {match.sharedCount}/{match.total} shared answers
            </p>
          </div>
        </div>
        <StartGameButton guestId={match.id} />
      </div>

      <div className="mt-5">
        <p className="kicker">You’re on the same page about</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {match.shared.slice(0, 5).map((signal) => (
            <span key={`${signal.questionId}-${signal.option}`} className="rounded-full bg-paper-200 px-3 py-1.5 text-[10px] font-semibold text-ink-700">
              {signal.label}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-5">
        <p className="kicker">Try one of these plans</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {match.planIdeas.map((idea) => <GamePlanCard key={idea.id} idea={idea} />)}
        </div>
      </div>
    </div>
  );
}
