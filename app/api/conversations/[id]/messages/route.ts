import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getConversationById, getMessages } from "@/lib/queries";

const schema = z.object({ body: z.string().trim().min(1).max(1000) });

async function member(id: string) {
  const user = await getCurrentUser();
  if (!user) return { error: NextResponse.json({ error: "Please log in first." }, { status: 401 }) };
  const conversation = getConversationById(id, user.id);
  if (!conversation) return { error: NextResponse.json({ error: "Conversation not found." }, { status: 404 }) };
  return { user, conversation };
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const access = await member(id);
  if ("error" in access) return access.error;
  return NextResponse.json({ messages: getMessages(id) });
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const access = await member(id);
  if ("error" in access) return access.error;

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Write a message first." }, { status: 400 });

  getDb()
    .prepare("INSERT INTO messages (id, conversation_id, sender_id, body, created_at) VALUES (?, ?, ?, ?, ?)")
    .run(`m_${randomUUID()}`, id, access.user.id, parsed.data.body, new Date().toISOString());

  return NextResponse.json({ ok: true, messages: getMessages(id) });
}
