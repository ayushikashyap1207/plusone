import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

const schema = z.object({
  reported_user_id: z.string().min(1),
  plan_id: z.string().optional().nullable(),
  reason: z.string().trim().min(3).max(120),
  details: z.string().trim().max(600).optional().default(""),
});

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please log in first." }, { status: 401 });

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Tell us briefly what happened." }, { status: 400 });
  if (parsed.data.reported_user_id === user.id) {
    return NextResponse.json({ error: "You cannot report yourself." }, { status: 400 });
  }

  const reported = getDb()
    .prepare("SELECT id FROM users WHERE id = ?")
    .get(parsed.data.reported_user_id);
  if (!reported) return NextResponse.json({ error: "That profile no longer exists." }, { status: 404 });

  getDb()
    .prepare(
      "INSERT INTO reports (id, reporter_id, reported_user_id, plan_id, reason, details, status, created_at) VALUES (?, ?, ?, ?, ?, ?, 'open', ?)",
    )
    .run(
      `rep_${randomUUID()}`,
      user.id,
      parsed.data.reported_user_id,
      parsed.data.plan_id || null,
      parsed.data.reason,
      parsed.data.details,
      new Date().toISOString(),
    );

  return NextResponse.json({ ok: true });
}
