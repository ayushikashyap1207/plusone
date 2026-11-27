"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, MapPin, ShieldCheck, Sparkles } from "lucide-react";
import { categoryMeta } from "@/lib/utils";

const ideas = [
  {
    title: "Pottery class + filter coffee",
    description: "A beginner-friendly studio slot, then coffee nearby. We can be bad at art together.",
    category: "Creative",
    venue: "Clay & Cup Studio",
    area: "Indiranagar",
    budget: 450,
  },
  {
    title: "Bookstore browse + chai",
    description: "Find a book with a terrible cover and a great first page. Chai after.",
    category: "Books",
    venue: "Blossom Book House",
    area: "Church Street",
    budget: 200,
  },
  {
    title: "Comedy open mic, low stakes",
    description: "A tiny room, six comics, one drink. We can leave after the first set if it is bad.",
    category: "Music",
    venue: "The Laughing Door",
    area: "Koramangala",
    budget: 300,
  },
];

function tomorrowTime() {
  const date = new Date();
  date.setDate(date.getDate() + 2);
  return date.toISOString().slice(0, 10);
}

export function CreatePlanForm({
  city,
  area,
  initial,
}: {
  city: string;
  area: string;
  initial?: {
    title?: string;
    description?: string;
    category?: string;
    venue?: string;
    area?: string;
    budget?: string;
  };
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    title: initial?.title || "",
    description: initial?.description || "",
    category: initial?.category || "Creative",
    venue: initial?.venue || "",
    area: initial?.area || area || "",
    city,
    date: tomorrowTime(),
    time: "17:00",
    budget: initial?.budget || "300",
    isPublic: true,
  });

  function update(key: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function useIdea(idea: (typeof ideas)[number]) {
    setForm((current) => ({
      ...current,
      title: idea.title,
      description: idea.description,
      category: idea.category,
      venue: idea.venue,
      area: idea.area,
      budget: String(idea.budget),
    }));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    const startsAt = new Date(`${form.date}T${form.time}:00`).toISOString();
    const res = await fetch("/api/plans", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: form.title,
        description: form.description,
        category: form.category,
        venue: form.venue,
        area: form.area,
        city: form.city,
        starts_at: startsAt,
        budget: Number(form.budget),
        is_public: form.isPublic,
      }),
    });
    const data = await res.json();
    setPending(false);
    if (!res.ok) {
      setError(data.error || "Could not create the plan.");
      return;
    }
    router.push(`/app/plans/${data.planId}`);
    router.refresh();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <form onSubmit={submit} className="card p-5 sm:p-7">
        <div className="grid gap-5">
          <label>
            <span className="label">The plan</span>
            <input
              className="input"
              value={form.title}
              onChange={(event) => update("title", event.target.value)}
              placeholder="Pottery class + filter coffee"
              maxLength={90}
              required
            />
            <span className="mt-1.5 block text-[11px] text-ink-500">Make it specific enough that someone can picture it.</span>
          </label>

          <label>
            <span className="label">Why this plan?</span>
            <textarea
              className="textarea"
              value={form.description}
              onChange={(event) => update("description", event.target.value)}
              placeholder="Tell them what to expect. Are you good at it? Is the point that you are not?"
              maxLength={600}
              required
            />
          </label>

          <div className="grid gap-5 sm:grid-cols-2">
            <label>
              <span className="label">Category</span>
              <select className="input" value={form.category} onChange={(event) => update("category", event.target.value)}>
                {Object.keys(categoryMeta).map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
            </label>
            <label>
              <span className="label">Budget per person</span>
              <div className="relative">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-ink-500">₹</span>
                <input
                  className="input pl-8"
                  type="number"
                  min={0}
                  max={5000}
                  value={form.budget}
                  onChange={(event) => update("budget", event.target.value)}
                  required
                />
              </div>
            </label>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <label>
              <span className="label">Public venue</span>
              <input
                className="input"
                value={form.venue}
                onChange={(event) => update("venue", event.target.value)}
                placeholder="A café, studio, park, or gallery"
                required
              />
            </label>
            <label>
              <span className="label">Neighbourhood</span>
              <input
                className="input"
                value={form.area}
                onChange={(event) => update("area", event.target.value)}
                placeholder="Indiranagar"
                required
              />
            </label>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <label>
              <span className="label">Day</span>
              <input
                className="input"
                type="date"
                min={new Date().toISOString().slice(0, 10)}
                value={form.date}
                onChange={(event) => update("date", event.target.value)}
                required
              />
            </label>
            <label>
              <span className="label">Time</span>
              <input
                className="input"
                type="time"
                value={form.time}
                onChange={(event) => update("time", event.target.value)}
                required
              />
            </label>
          </div>

          <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-sage-100 p-4">
            <input
              type="checkbox"
              checked={form.isPublic}
              onChange={(event) => setForm((current) => ({ ...current, isPublic: event.target.checked }))}
              className="mt-0.5 h-4 w-4 accent-[#4b6b54]"
            />
            <span>
              <span className="block text-xs font-bold text-sage-700">This is a public place</span>
              <span className="mt-1 block text-[11px] leading-5 text-sage-700/75">
                Café, studio, park, gallery, or another public venue. No home addresses. The venue and safety gate are shared only after a request is accepted.
              </span>
            </span>
          </label>

          {error ? <p className="rounded-xl bg-coral-500/10 px-3 py-2 text-xs font-semibold text-coral-600">{error}</p> : null}

          <button className="btn-coral w-full sm:w-auto" disabled={pending || !form.isPublic}>
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
            {pending ? "Publishing your plan" : "Publish plan"}
          </button>
        </div>
      </form>

      <aside className="space-y-4">
        <div className="rounded-[26px] border border-ink-950/10 bg-paper-200/70 p-5">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-coral-600" />
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.1em] text-ink-600">Plan Copilot</p>
              <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-ink-400">Curated v0</p>
            </div>
          </div>
          <p className="mt-2 text-xs leading-5 text-ink-600">Start with a plan prompt, then make it yours. The best plan is specific, public, and a little bit honest.</p>
          <div className="mt-4 grid gap-2">
            {ideas.map((idea) => (
              <button key={idea.title} type="button" onClick={() => useIdea(idea)} className="rounded-xl border border-ink-950/10 bg-white p-3 text-left transition hover:border-ink-950/25">
                <span className="block text-[11px] font-bold">{idea.title}</span>
                <span className="mt-1 flex items-center gap-1 text-[10px] text-ink-500"><MapPin className="h-3 w-3" /> {idea.area} · ₹{idea.budget}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="rounded-[26px] border border-ink-950/10 bg-ink-950 p-5 text-paper-50">
          <p className="text-xs font-bold">A good first plan has three things</p>
          <div className="mt-3 grid gap-2 text-[11px] leading-5 text-paper-200/70">
            <span><strong className="text-paper-50">A place.</strong> Public, easy to reach, easy to leave.</span>
            <span><strong className="text-paper-50">A time.</strong> Specific enough to show up for.</span>
            <span><strong className="text-paper-50">A reason.</strong> Something to do when the conversation pauses.</span>
          </div>
        </div>
      </aside>
    </div>
  );
}
