import Link from "next/link";
import { ArrowUpRight, MapPin, Wallet } from "lucide-react";
import type { GamePlanIdea } from "@/lib/game";

export function GamePlanCard({ idea }: { idea: GamePlanIdea }) {
  const params = new URLSearchParams({
    title: idea.title,
    description: idea.description,
    category: idea.category,
    venue: idea.venue,
    area: idea.area,
    budget: String(idea.budget),
  });

  return (
    <Link href={`/app/plans/new?${params.toString()}`} className="group flex flex-col rounded-2xl border border-ink-950/10 bg-paper-50 p-4 transition hover:-translate-y-0.5 hover:border-ink-950/25 hover:bg-white">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-ink-500">{idea.category}</p>
          <h3 className="mt-1.5 font-display text-xl leading-tight tracking-[-0.025em]">{idea.title}</h3>
        </div>
        <ArrowUpRight className="h-4 w-4 shrink-0 text-ink-400 transition group-hover:text-coral-600" />
      </div>
      <p className="mt-2 line-clamp-2 text-[11px] leading-5 text-ink-600">{idea.description}</p>
      <div className="mt-auto flex flex-wrap gap-3 pt-3 text-[10px] font-semibold text-ink-500">
        <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{idea.area}</span>
        <span className="inline-flex items-center gap-1"><Wallet className="h-3 w-3" />{idea.budget ? `₹${idea.budget}` : "Free"}</span>
      </div>
      <p className="mt-2 text-[10px] italic leading-4 text-coral-600">“{idea.why}”</p>
    </Link>
  );
}
