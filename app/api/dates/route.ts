import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { dbGet, dbRun } from "@/lib/db";
import { getConversationById, getDateByConversation } from "@/lib/queries";
import type { Plan } from "@/lib/types";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please log in first." }, { status: 401 });

  const body = (await request.json().catch(() => null)) as { conversationId?: string } | null;
  if (!body?.conversationId) return NextResponse.json({ error: "Conversation is required." }, { status: 400 });

  const conversation = await getConversationById(body.conversationId, user.id);
  if (!conversation) return NextResponse.json({ error: "Conversation not found." }, { status: 404 });

  const existing = await getDateByConversation(conversation.id);
  if (existing) return NextResponse.json({ ok: true, dateId: existing.id });

  const plan = await dbGet<Plan>("SELECT * FROM plans WHERE id = ?", [conversation.plan_id]);
  if (!plan) return NextResponse.json({ error: "Plan not found." }, { status: 404 });

  const id = `d_${randomUUID()}`;
  await dbRun(
    `INSERT INTO dates (
      id, conversation_id, plan_id, host_id, guest_id, venue, starts_at,
      host_confirmed, guest_confirmed, guardian_name, guardian_contact,
      guardian_token, safety_complete, checkin, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 0, 0, '', '', ?, 0, 'not_started', ?)`,
    [
      id,
      conversation.id,
      plan.id,
      conversation.host_id,
      conversation.guest_id,
      plan.venue,
      plan.starts_at,
      `g_${randomUUID()}`,
      new Date().toISOString(),
    ],
  );

  return NextResponse.json({ ok: true, dateId: id });
}
