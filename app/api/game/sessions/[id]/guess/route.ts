import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { dbGet, dbRun } from "@/lib/db";
import { GUESS_QUESTIONS, GUESS_COUNT } from "@/lib/game-queries";
import { optionFor } from "@/lib/game";
import { checkRateLimit } from "@/lib/rate-limit";

const schema = z.object({ guesses: z.record(z.string(), z.string()) });

type SessionRow = { id: string; host_id: string; guest_id: string; status: string };

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please log in first." }, { status: 401 });

  const { id } = await params;
  const session = await dbGet<SessionRow>(
    "SELECT id, host_id, guest_id, status FROM game_sessions WHERE id = ? AND (host_id = ? OR guest_id = ?)",
    [id, user.id, user.id],
  );
  if (!session) return NextResponse.json({ error: "Game not found." }, { status: 404 });

  const limit = await checkRateLimit(request, "game-guess", 20, 3600, user.id);
  if (!limit.ok) return NextResponse.json({ error: "Too many guesses. Try again later." }, { status: 429 });

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid guesses." }, { status: 400 });

  const entries = Object.entries(parsed.data.guesses);
  if (entries.length !== GUESS_COUNT) {
    return NextResponse.json({ error: "Guess all five cards." }, { status: 400 });
  }
  for (const [questionId, guess] of entries) {
    if (!GUESS_QUESTIONS.some((question) => question.id === questionId) || !optionFor(questionId, guess)) {
      return NextResponse.json({ error: "One of those guesses is not valid." }, { status: 400 });
    }
  }

  for (const [questionId, guess] of entries) {
    await dbRun(
      `INSERT INTO game_guesses (session_id, guesser_id, question_id, guess, created_at)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(session_id, guesser_id, question_id) DO UPDATE SET guess = excluded.guess`,
      [id, user.id, questionId, guess, new Date().toISOString()],
    );
  }

  const counts = await dbGet<{ my_count: number; other_count: number }>(
    `SELECT
      (SELECT COUNT(*) FROM game_guesses WHERE session_id = ? AND guesser_id = ?) AS my_count,
      (SELECT COUNT(*) FROM game_guesses WHERE session_id = ? AND guesser_id = ?) AS other_count`,
    [id, user.id, id, session.host_id === user.id ? session.guest_id : session.host_id],
  );

  const myCount = Number(counts?.my_count || 0);
  const otherCount = Number(counts?.other_count || 0);
  const complete = myCount === GUESS_COUNT && otherCount === GUESS_COUNT;
  const status = complete
    ? "complete"
    : myCount === GUESS_COUNT
      ? session.host_id === user.id
        ? "host_done"
        : "guest_done"
      : "pending";

  await dbRun(
    "UPDATE game_sessions SET status = ?, completed_at = ? WHERE id = ?",
    [status, complete ? new Date().toISOString() : null, id],
  );

  return NextResponse.json({ ok: true, status, complete });
}
