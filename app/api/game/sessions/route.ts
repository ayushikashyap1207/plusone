import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { dbGet, dbRun } from "@/lib/db";
import { getGameAnswers } from "@/lib/game-queries";
import { checkRateLimit } from "@/lib/rate-limit";

const schema = z.object({ guestId: z.string().min(1) });

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please log in first." }, { status: 401 });

  const limit = await checkRateLimit(request, "game-session", 10, 3600, user.id);
  if (!limit.ok) return NextResponse.json({ error: "Too many game invites. Try again later." }, { status: 429 });

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Choose someone to play with." }, { status: 400 });
  if (parsed.data.guestId === user.id) return NextResponse.json({ error: "You cannot play with yourself." }, { status: 400 });

  const guest = await dbGet<{ id: string; city: string; suspended: number }>(
    "SELECT id, city, suspended FROM users WHERE id = ?",
    [parsed.data.guestId],
  );
  if (!guest || guest.suspended) return NextResponse.json({ error: "That profile is not available." }, { status: 404 });
  if (guest.city !== user.city) return NextResponse.json({ error: "You can only play with people in your city." }, { status: 403 });

  const guestAnswers = await getGameAnswers(guest.id);
  if (Object.keys(guestAnswers).length < 6) {
    return NextResponse.json({ error: "They have not finished their deck yet." }, { status: 409 });
  }

  const existing = await dbGet<{ id: string }>(
    `SELECT id FROM game_sessions
     WHERE (host_id = ? AND guest_id = ?) OR (host_id = ? AND guest_id = ?)`,
    [user.id, guest.id, guest.id, user.id],
  );
  if (existing) return NextResponse.json({ ok: true, sessionId: existing.id });

  const id = `gs_${randomUUID()}`;
  await dbRun(
    "INSERT INTO game_sessions (id, host_id, guest_id, status, created_at) VALUES (?, ?, ?, 'pending', ?)",
    [id, user.id, guest.id, new Date().toISOString()],
  );

  return NextResponse.json({ ok: true, sessionId: id });
}
