import Link from "next/link";
import { ArrowUpRight, MapPin, Wallet } from "lucide-react";
import type { GamePlanIdea } from "@/lib/game";
import { dateTypeImage } from "@/lib/date-images";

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
    <Link href={`/app/plans/new?${params.toString()}`} className="group flex flex-col overflow-hidden rounded-2xl border border-ink-950/10 bg-paper-50 transition hover:-translate-y-0.5 hover:border-ink-950/25 hover:bg-white">
      <div className="relative h-24 overflow-hidden bg-paper-200">
        <img src={dateTypeImage(idea.category)} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" loading="lazy" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950/35 via-transparent to-transparent" />
        <span className="absolute bottom-2 left-3 rounded-full bg-paper-50/90 px-2 py-1 text-[8px] font-bold uppercase tracking-[0.1em] text-ink-800 backdrop-blur">{idea.category}</span>
      </div>
      <div className="flex flex-1 flex-col p-4">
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
      </div>
    </Link>
  );
}
