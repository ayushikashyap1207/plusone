import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { dbRun } from "@/lib/db";
import { recordPreferenceEvent } from "@/lib/preferences";

const schema = z.object({
  title: z.string().trim().min(5).max(90),
  description: z.string().trim().min(10).max(600),
  category: z.string().trim().min(2).max(30),
  venue: z.string().trim().min(2).max(120),
  area: z.string().trim().min(2).max(60),
  city: z.string().trim().min(2).max(60),
  starts_at: z.string().datetime(),
  budget: z.number().int().min(0).max(5000),
  is_public: z.literal(true),
});

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please log in first." }, { status: 401 });

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Check the plan details and try again." }, { status: 400 });
  }

  const data = parsed.data;
  if (new Date(data.starts_at).getTime() < Date.now()) {
    return NextResponse.json({ error: "Pick a time in the future." }, { status: 400 });
  }

  const id = `p_${randomUUID()}`;
  await dbRun(
    `INSERT INTO plans (
      id, host_id, title, description, category, venue, area, city,
      starts_at, budget, group_size, is_public, status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 2, 1, 'open', ?)`,
    [
      id,
      user.id,
      data.title,
      data.description,
      data.category,
      data.venue,
      data.area,
      user.city,
      data.starts_at,
      data.budget,
      new Date().toISOString(),
    ],
  );

  await recordPreferenceEvent({
    userId: user.id,
    category: data.category,
    area: data.area,
    budget: data.budget,
    eventType: "plan_created",
  });

  return NextResponse.json({ ok: true, planId: id });
}
