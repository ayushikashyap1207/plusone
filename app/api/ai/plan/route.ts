import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { generateDatePlans, InvalidPlanPromptError } from "@/lib/ai/plan-copilot";
import { checkRateLimit } from "@/lib/rate-limit";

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

  try {
    const result = await generateDatePlans({
      prompt: parsed.data.prompt,
      area: parsed.data.area || user.area,
      budget: parsed.data.budget ?? 500,
    });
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
