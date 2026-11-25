import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { dbGet, getDb } from "@/lib/db";
import { getRequestWithPlan } from "@/lib/queries";

const schema = z.object({ status: z.enum(["accepted", "declined"]) });

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please log in first." }, { status: 401 });

  const { id } = await params;
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid response." }, { status: 400 });

  const row = await getRequestWithPlan(id);
  if (!row) return NextResponse.json({ error: "Request not found." }, { status: 404 });
  if (row.host_id !== user.id) return NextResponse.json({ error: "Only the host can respond." }, { status: 403 });
  if (row.status !== "pending") return NextResponse.json({ error: "This request was already handled." }, { status: 409 });

  if (parsed.data.status === "declined") {
    await getDb().execute({ sql: "UPDATE requests SET status = 'declined' WHERE id = ?", args: [id] });
    return NextResponse.json({ ok: true });
  }

  const plan = await dbGet<{ status: string }>("SELECT status FROM plans WHERE id = ?", [row.plan_id]);
  if (!plan || plan.status !== "open") {
    return NextResponse.json({ error: "This plan is no longer open." }, { status: 409 });
  }

  const conversationId = `c_${randomUUID()}`;
  const tx = await getDb().transaction("write");
  try {
    await tx.execute({ sql: "UPDATE requests SET status = 'accepted' WHERE id = ?", args: [id] });
    await tx.execute({
      sql: "UPDATE requests SET status = 'declined' WHERE plan_id = ? AND id != ? AND status = 'pending'",
      args: [row.plan_id, id],
    });
    await tx.execute({ sql: "UPDATE plans SET status = 'matched' WHERE id = ?", args: [row.plan_id] });

    const existing = await tx.execute({
      sql: "SELECT id FROM conversations WHERE plan_id = ? AND guest_id = ?",
      args: [row.plan_id, row.requester_id],
    });

    if (!existing.rows[0]) {
      await tx.execute({
        sql: "INSERT INTO conversations (id, plan_id, host_id, guest_id, created_at) VALUES (?, ?, ?, ?, ?)",
        args: [conversationId, row.plan_id, user.id, row.requester_id, new Date().toISOString()],
      });
    }
    await tx.commit();
  } catch (error) {
    await tx.rollback();
    throw error;
  }

  const conversation = await dbGet<{ id: string }>(
    "SELECT id FROM conversations WHERE plan_id = ? AND guest_id = ?",
    [row.plan_id, row.requester_id],
  );

  return NextResponse.json({ ok: true, conversationId: conversation?.id ?? conversationId });
}
