import { DATE_CATALOG, type CatalogItem } from "./catalog";
import { callModel } from "./provider";
import type { AiPlanIdea, AiPlanResponse } from "./types";

export type PlanCopilotRequest = {
  prompt: string;
  area?: string;
  budget?: number;
};

type Candidate = CatalogItem & { score: number };

const categoryHints: Record<string, string[]> = {
  food: ["food", "coffee", "cafe", "chai", "brunch", "pizza", "street", "khana", "restaurant"],
  books: ["book", "bookstore", "reading", "kitaab", "library"],
  creative: ["creative", "pottery", "art", "draw", "sketch", "painting", "gallery", "clay"],
  outdoors: ["outdoor", "walk", "park", "market", "nature", "trek", "morning"],
  music: ["music", "comedy", "live", "band", "open mic", "performance"],
  games: ["game", "board", "arcade", "catan", "fifa", "playful"],
  film: ["film", "movie", "cinema", "screening"],
};

const moodHints: Record<string, string[]> = {
  quiet: ["quiet", "calm", "low pressure", "low-pressure", "cosy", "cozy", "introvert", "shant"],
  playful: ["fun", "playful", "competitive", "game", "arcade", "meme"],
  creative: ["creative", "art", "pottery", "sketch", "make"],
  romantic: ["romantic", "date night", "candle", "sunset"],
  adventurous: ["adventure", "trek", "new", "try"],
};

function words(value: string) {
  return value.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, " ").split(/\s+/).filter(Boolean);
}

function scoreItem(item: CatalogItem, request: PlanCopilotRequest, promptLower: string): number {
  let score = 0;
  const budget = request.budget ?? 500;

  if (item.budget <= budget) score += 4;
  else if (item.budget <= budget * 1.2) score += 1;
  else return -100;

  if (request.area && item.area.toLowerCase() === request.area.toLowerCase()) score += 3;
  if (request.area && promptLower.includes(request.area.toLowerCase())) score += 2;

  if (promptLower.includes(item.venue.toLowerCase())) score += 8;
  if (promptLower.includes(item.category.toLowerCase())) score += 3;

  for (const tag of item.tags) {
    if (promptLower.includes(tag.toLowerCase())) score += 2;
  }

  for (const [category, hints] of Object.entries(categoryHints)) {
    if (hints.some((hint) => promptLower.includes(hint)) && item.category.toLowerCase() === category) score += 3;
  }

  for (const [mood, hints] of Object.entries(moodHints)) {
    if (hints.some((hint) => promptLower.includes(hint)) && item.tags.includes(mood)) score += 2;
  }

  if (item.budget === 0) score += 1;
  return score;
}

export function retrieveCandidates(request: PlanCopilotRequest): Candidate[] {
  const promptLower = request.prompt.toLowerCase();
  const scored = DATE_CATALOG.map((item) => ({ ...item, score: scoreItem(item, request, promptLower) }))
    .filter((item) => item.score > -50)
    .sort((a, b) => b.score - a.score);

  const budget = request.budget ?? 500;
  let shortlist = scored.filter((item) => item.budget <= budget);
  if (shortlist.length < 3) shortlist = scored.slice(0, 6);
  return shortlist.slice(0, 6);
}

function fallbackIdeas(candidates: Candidate[], request: PlanCopilotRequest): AiPlanIdea[] {
  const budget = request.budget ?? 500;
  return candidates.slice(0, 3).map((candidate, index) => ({
    id: `fallback-${candidate.id}-${index}`,
    sourceId: candidate.id,
    title: candidate.title,
    description: candidate.description,
    category: candidate.category,
    venue: candidate.venue,
    area: candidate.area,
    budget: candidate.budget,
    durationMin: candidate.durationMin,
    why:
      candidate.budget > budget
        ? "A slightly higher-budget option that still fits the mood of your request."
        : candidate.score >= 8
          ? `It matches your prompt closely and stays within your ₹${budget} budget.`
          : `A low-pressure public plan that fits your ₹${budget} budget and your neighbourhood.`,
    safetyNotes: candidate.safetyNotes,
  }));
}

type ModelPlan = {
  candidateId?: string;
  title?: string;
  description?: string;
  why?: string;
  durationMin?: number;
};

function parseModelJson(text: string): ModelPlan[] | null {
  const cleaned = text.replace(/```json|```/gi, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) return null;

  try {
    const parsed = JSON.parse(cleaned.slice(start, end + 1)) as { plans?: ModelPlan[] };
    return Array.isArray(parsed.plans) ? parsed.plans : null;
  } catch {
    return null;
  }
}

function short(value: unknown, max: number) {
  return typeof value === "string" && value.trim() ? value.trim().slice(0, max) : "";
}

export class InvalidPlanPromptError extends Error {
  constructor(message = "That prompt is not understandable enough to build a date plan.") {
    super(message);
    this.name = "InvalidPlanPromptError";
  }
}

const usefulWords = new Set([
  ...DATE_CATALOG.flatMap((item) => [
    ...item.tags.flatMap((tag) => tag.toLowerCase().split(/\s+/)),
    item.category.toLowerCase(),
    item.area.toLowerCase(),
  ]),
  "date", "plan", "meet", "someone", "first", "evening", "weekend", "day", "night",
  "something", "anything", "fun", "nice", "good", "want", "would", "like", "near",
  "around", "budget", "rupees", "rupee", "low", "pressure", "quiet", "creative",
  "coffee", "book", "books", "walk", "game", "games", "film", "music", "food", "art",
  "chai", "cafe", "café", "park", "activity", "chill", "chilled", "kuch", "shaam",
  "romantic", "cosy", "cozy", "indoor", "outdoor", "weekday", "sunday", "saturday",
]);

export function isMeaningfulPlanPrompt(value: string) {
  const prompt = value.trim();
  if (!prompt) return false;
  const letters = (prompt.match(/[a-z]/gi) || []).length;
  const vowels = (prompt.match(/[aeiou]/gi) || []).length;
  const words = prompt.toLowerCase().match(/[a-z]+/g) || [];
  if (letters < 3 || vowels < 1 || !words.length) return false;
  if (letters / Math.max(prompt.length, 1) < 0.45) return false;
  if (words.some((word) => word.length > 24)) return false;
  if (/([a-z])\1{5,}/i.test(prompt)) return false;
  if (new Set(words).size < Math.min(2, words.length)) return false;
  if (words.length === 1) return usefulWords.has(words[0]);
  if (words.some((word) => usefulWords.has(word))) return true;
  return words.length >= 3 && letters >= 12 && vowels >= 3;
}

export async function generateDatePlans(request: PlanCopilotRequest): Promise<AiPlanResponse> {
  if (!isMeaningfulPlanPrompt(request.prompt)) {
    throw new InvalidPlanPromptError();
  }

  const startedAt = Date.now();
  const candidates = retrieveCandidates(request);
  const budget = request.budget ?? 500;

  if (!candidates.length) {
    return { ideas: [], provider: "curated-fallback", fallback: true, latencyMs: Date.now() - startedAt };
  }

  const candidateById = new Map(candidates.map((candidate) => [candidate.id, candidate]));
  const candidateText = candidates
    .map(
      (candidate) =>
        `- ${candidate.id}: ${candidate.title} | ${candidate.venue}, ${candidate.area} | ${candidate.category} | ₹${candidate.budget} | ${candidate.durationMin} min | tags: ${candidate.tags.join(", ")}`,
    )
    .join("\n");

  const messages = [
    {
      role: "system" as const,
      content:
        "You are PlusOne's date-planning copilot. You create safe, public first-date plans. You may only use the provided candidate IDs and venues. Never invent a venue, private address, or price. Return only valid JSON, no markdown.",
    },
    {
      role: "user" as const,
      content: `User request: "${request.prompt}"
Requested area: ${request.area || "anywhere in Bengaluru"}
Budget per person: ₹${budget}

Candidates:
${candidateText}

Return exactly 3 plans in this schema:
{"plans":[{"candidateId":"one id above","title":"short title","description":"1-2 sentences","why":"why it fits this person","durationMin":90}]}

Rules:
- Only use candidate IDs from the list.
- Do not change venue, area, category, or budget.
- Keep the first date public and easy to leave.
- Keep titles under 80 characters and descriptions under 240 characters.
- Vary the ideas across different categories when possible.`,
    },
  ];

  try {
    const result = await callModel(messages);
    const modelPlans = parseModelJson(result.text);
    if (!modelPlans?.length) {
      return { ideas: fallbackIdeas(candidates, request), provider: "curated-fallback", fallback: true, latencyMs: Date.now() - startedAt };
    }

    const ideas: AiPlanIdea[] = [];
    const used = new Set<string>();

    for (const plan of modelPlans) {
      if (!plan.candidateId || used.has(plan.candidateId)) continue;
      const candidate = candidateById.get(plan.candidateId);
      if (!candidate) continue;
      used.add(candidate.id);
      ideas.push({
        id: `ai-${candidate.id}-${ideas.length}`,
        sourceId: candidate.id,
        title: short(plan.title, 80) || candidate.title,
        description: short(plan.description, 240) || candidate.description,
        category: candidate.category,
        venue: candidate.venue,
        area: candidate.area,
        budget: candidate.budget,
        durationMin: Math.max(30, Math.min(180, Number(plan.durationMin) || candidate.durationMin)),
        why: short(plan.why, 160) || "A public, low-pressure plan that fits your request.",
        safetyNotes: candidate.safetyNotes,
      });
    }

    const fallback = fallbackIdeas(
      candidates.filter((candidate) => !used.has(candidate.id)),
      request,
    );
    while (ideas.length < 3 && fallback.length) {
      const next = fallback.shift();
      if (next) ideas.push(next);
    }

    if (!ideas.length) {
      return { ideas: fallbackIdeas(candidates, request), provider: "curated-fallback", fallback: true, latencyMs: Date.now() - startedAt };
    }

    return {
      ideas: ideas.slice(0, 3),
      provider: result.provider,
      fallback: ideas.some((idea) => idea.id.startsWith("fallback-")),
      latencyMs: Date.now() - startedAt,
    };
  } catch (error) {
    console.error("[PlusOne] Plan Copilot fell back to curated plans", error);
    return { ideas: fallbackIdeas(candidates, request), provider: "curated-fallback", fallback: true, latencyMs: Date.now() - startedAt };
  }
}
