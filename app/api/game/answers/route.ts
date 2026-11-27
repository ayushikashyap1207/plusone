import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { dbRun } from "@/lib/db";
import { GAME_QUESTIONS, optionFor } from "@/lib/game";
import { checkRateLimit } from "@/lib/rate-limit";

const schema = z.object({ answers: z.record(z.string(), z.string()) });

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please log in first." }, { status: 401 });

  const limit = await checkRateLimit(request, "game-answers", 10, 3600, user.id);
  if (!limit.ok) return NextResponse.json({ error: "You are updating your deck too often." }, { status: 429 });

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid game answers." }, { status: 400 });

  const entries = Object.entries(parsed.data.answers);
  if (entries.length < 6) {
    return NextResponse.json({ error: "Answer at least six cards first." }, { status: 400 });
  }

  for (const [questionId, answer] of entries) {
    if (!optionFor(questionId, answer)) {
      return NextResponse.json({ error: "One of those answers is not valid." }, { status: 400 });
    }
  }

  for (const [questionId, answer] of entries) {
    await dbRun(
      `INSERT INTO game_answers (user_id, question_id, answer, updated_at)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(user_id, question_id) DO UPDATE SET answer = excluded.answer, updated_at = excluded.updated_at`,
      [user.id, questionId, answer, new Date().toISOString()],
    );
  }

  return NextResponse.json({ ok: true, answered: entries.length, total: GAME_QUESTIONS.length });
}
