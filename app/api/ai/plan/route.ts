import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import {
  generateDatePlans,
  InvalidPlanPromptError,
  isMeaningfulPlanPrompt,
} from "@/lib/ai/plan-copilot";
import { callAiService } from "@/lib/ai/service";
import { checkRateLimit } from "@/lib/rate-limit";
import { getPreferenceCategories } from "@/lib/preferences";

export const maxDuration = 60;

const schema = z.object({
  prompt: z.string().trim().min(3).max(300),
  area: z.string().trim().max(60).optional(),
  budget: z.number().int().min(0).max(5000).optional(),
});

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please log in first." }, { status: 401 });

  const limit = await checkRateLimit(request, "ai-plan", 20, 3600, user.id);
  if (!limit.ok) return NextResponse.json({ error: "You have hit the AI plan limit for now." }, { status: 429 });

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Tell us a little more about the plan you want." }, { status: 400 });

  const area = parsed.data.area || user.area;
  const budget = parsed.data.budget ?? 500;
  if (!isMeaningfulPlanPrompt(parsed.data.prompt)) {
    return NextResponse.json(
      { error: "Tell us what kind of date you want—try a mood, activity, area, or budget." },
      { status: 422 },
    );
  }

  const preferences = await getPreferenceCategories(user.id);
  const serviceResult = await callAiService<{
    ideas: unknown;
    provider: string;
    fallback: boolean;
    latencyMs: number;
  }>("/plan", { prompt: parsed.data.prompt, area, budget, preferences });

  if (serviceResult) return NextResponse.json(serviceResult);

  try {
    const result = await generateDatePlans({ prompt: parsed.data.prompt, area, budget });
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof InvalidPlanPromptError) {
      return NextResponse.json(
        { error: "Tell us what kind of date you want—try a mood, activity, area, or budget." },
        { status: 422 },
      );
    }
    console.error("[PlusOne] Plan Copilot error", error);
    return NextResponse.json({ error: "Copilot could not build a plan right now." }, { status: 500 });
  }
}
