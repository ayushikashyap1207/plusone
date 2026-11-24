"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useState } from "react";
import { cn, categoryMeta } from "@/lib/utils";

const categories = ["All", ...Object.keys(categoryMeta)];

export function PlanFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeCategory = searchParams.get("category") || "All";
  const activeBudget = searchParams.get("budget") || "any";
  const [query, setQuery] = useState(searchParams.get("q") || "");

  function setParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (!value || value === "All" || value === "any") params.delete(key);
    else params.set(key, value);
    const qs = params.toString();
    router.push(qs ? `/app?${qs}` : "/app");
  }

  function submitSearch(event: React.FormEvent) {
    event.preventDefault();
    setParam("q", query.trim());
  }

  const hasFilters = activeCategory !== "All" || activeBudget !== "any" || Boolean(searchParams.get("q"));

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center gap-2">
        <div className="no-scrollbar flex max-w-full items-center gap-1.5 overflow-x-auto pb-1">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setParam("category", category)}
              className={cn(
                "shrink-0 rounded-full border px-3.5 py-2 text-[11px] font-bold transition",
                activeCategory === category
                  ? "border-ink-950 bg-ink-950 text-paper-50"
                  : "border-ink-950/10 bg-white text-ink-600 hover:border-ink-950/25 hover:text-ink-950",
              )}
            >
              {category}
            </button>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-2">
          <form onSubmit={submitSearch} className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-500" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search plans"
              className="h-9 w-[150px] rounded-full border border-ink-950/10 bg-white pl-8 pr-3 text-[11px] outline-none transition focus:border-ink-950/30 sm:w-[190px]"
            />
          </form>
          <label className="relative inline-flex items-center gap-1.5 rounded-full border border-ink-950/10 bg-white px-3 py-2 text-[11px] font-bold text-ink-600">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <select
              value={activeBudget}
              onChange={(event) => setParam("budget", event.target.value)}
              className="cursor-pointer appearance-none bg-transparent pr-1 outline-none"
              aria-label="Maximum budget"
            >
              <option value="any">Any budget</option>
              <option value="250">Under ₹250</option>
              <option value="500">Under ₹500</option>
              <option value="1000">Under ₹1,000</option>
            </select>
          </label>
          {hasFilters ? (
            <button
              onClick={() => router.push("/app")}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-ink-950/10 bg-white text-ink-500 hover:text-ink-950"
              title="Clear filters"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
