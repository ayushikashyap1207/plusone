export type AiPlanIdea = {
  id: string;
  sourceId: string;
  title: string;
  description: string;
  category: string;
  venue: string;
  area: string;
  budget: number;
  durationMin: number;
  why: string;
  safetyNotes: string[];
};

export type AiPlanResponse = {
  ideas: AiPlanIdea[];
  provider: "openai" | "groq" | "pollinations" | "curated-fallback";
  fallback: boolean;
  latencyMs: number;
};
