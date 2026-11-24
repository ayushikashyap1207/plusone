import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getRequestWithPlan } from "@/lib/queries";

const schema = z.object({ status: z.enum(["accepted", "declined"]) });

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please log in first." }, { status: 401 });

  const { id } = await params;
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid response." }, { status: 400 });

  const db = getDb();
  const row = getRequestWithPlan(id);
  if (!row) return NextResponse.json({ error: "Request not found." }, { status: 404 });
  if (row.host_id !== user.id) return NextResponse.json({ error: "Only the host can respond." }, { status: 403 });
  if (row.status !== "pending") return NextResponse.json({ error: "This request was already handled." }, { status: 409 });

  if (parsed.data.status === "declined") {
    db.prepare("UPDATE requests SET status = 'declined' WHERE id = ?").run(id);
    return NextResponse.json({ ok: true });
  }

  const plan = db.prepare("SELECT status FROM plans WHERE id = ?").get(row.plan_id) as { status: string } | undefined;
  if (!plan || plan.status !== "open") {
    return NextResponse.json({ error: "This plan is no longer open." }, { status: 409 });
  }

  const conversationId = `c_${randomUUID()}`;

  db.transaction(() => {
    db.prepare("UPDATE requests SET status = 'accepted' WHERE id = ?").run(id);
    db.prepare("UPDATE requests SET status = 'declined' WHERE plan_id = ? AND id != ? AND status = 'pending'").run(
      row.plan_id,
      id,
    );
    db.prepare("UPDATE plans SET status = 'matched' WHERE id = ?").run(row.plan_id);

    const existing = db
      .prepare("SELECT id FROM conversations WHERE plan_id = ? AND guest_id = ?")
      .get(row.plan_id, row.requester_id) as { id: string } | undefined;

    if (!existing) {
      db.prepare(
        "INSERT INTO conversations (id, plan_id, host_id, guest_id, created_at) VALUES (?, ?, ?, ?, ?)",
      ).run(conversationId, row.plan_id, user.id, row.requester_id, new Date().toISOString());
    }
  })();

  const conversation = db
    .prepare("SELECT id FROM conversations WHERE plan_id = ? AND guest_id = ?")
    .get(row.plan_id, row.requester_id) as { id: string };

  return NextResponse.json({ ok: true, conversationId: conversation.id });
}
