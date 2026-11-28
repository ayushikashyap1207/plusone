import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { recordPreferenceEvent } from "@/lib/preferences";

const schema = z.object({
  category: z.string().trim().min(1).max(30),
  area: z.string().trim().max(60).optional(),
  budget: z.number().int().min(0).max(5000).optional(),
});

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid preference event." }, { status: 400 });

  await recordPreferenceEvent({
    userId: user.id,
    category: parsed.data.category,
    area: parsed.data.area,
    budget: parsed.data.budget,
    eventType: "ai_plan_selected",
  });
  return NextResponse.json({ ok: true });
}
