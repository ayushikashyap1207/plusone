import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import type { Plan } from "@/lib/types";

const schema = z.object({ note: z.string().trim().max(240).optional().default("") });

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please log in first." }, { status: 401 });

  const { id } = await params;
  const parsed = schema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "That note is a little too long." }, { status: 400 });

  const db = getDb();
  const plan = db.prepare("SELECT * FROM plans WHERE id = ?").get(id) as Plan | undefined;
  if (!plan) return NextResponse.json({ error: "That plan no longer exists." }, { status: 404 });
  if (plan.city !== user.city) return NextResponse.json({ error: "That plan is in another city." }, { status: 403 });
  if (plan.host_id === user.id) return NextResponse.json({ error: "That is your own plan." }, { status: 400 });
  if (plan.status !== "open") return NextResponse.json({ error: "That plan is already matched." }, { status: 409 });
  if (new Date(plan.starts_at).getTime() < Date.now()) {
    return NextResponse.json({ error: "That plan has already passed." }, { status: 409 });
  }

  const existing = db
    .prepare("SELECT id, status FROM requests WHERE plan_id = ? AND requester_id = ?")
    .get(id, user.id) as { id: string; status: string } | undefined;

  if (existing) {
    return NextResponse.json(
      { error: existing.status === "accepted" ? "You are already matched." : "You already have a request on this plan." },
      { status: 409 },
    );
  }

  db.prepare(
    "INSERT INTO requests (id, plan_id, requester_id, note, status, created_at) VALUES (?, ?, ?, ?, 'pending', ?)",
  ).run(`r_${randomUUID()}`, id, user.id, parsed.data.note, new Date().toISOString());

  return NextResponse.json({ ok: true });
}
