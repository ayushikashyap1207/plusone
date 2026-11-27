import { dbAll, dbGet } from "./db";
import {
  buildPlanIdeas,
  GAME_QUESTIONS,
  sharedSignals,
  type GamePlanIdea,
  type SharedSignal,
} from "./game";
import type { PublicUser, User } from "./types";

export const GUESS_QUESTIONS = GAME_QUESTIONS.slice(0, 5);
export const GUESS_COUNT = GUESS_QUESTIONS.length;

export type GameMatch = {
  id: string;
  name: string;
  age: number;
  photo: string;
  area: string;
  verified: number;
  intent: string;
  shared: SharedSignal[];
  sharedCount: number;
  total: number;
  planIdeas: GamePlanIdea[];
};

type AnswerRow = {
  user_id: string;
  question_id: string;
  answer: string;
  name: string;
  age: number;
  photo: string;
  area: string;
  verified: number;
  intent: string;
};

export async function getGameAnswers(userId: string): Promise<Record<string, string>> {
  const rows = await dbAll<{ question_id: string; answer: string }>(
    "SELECT question_id, answer FROM game_answers WHERE user_id = ?",
    [userId],
  );
  return Object.fromEntries(rows.map((row) => [row.question_id, row.answer]));
}

export async function getGameMatches(user: User, limit = 6): Promise<GameMatch[]> {
  const myAnswers = await getGameAnswers(user.id);
  if (Object.keys(myAnswers).length < 6) return [];

  const where = ["u.city = ?", "u.id != ?", "u.suspended = 0"];
  const args: Array<string | number> = [user.city, user.id];
  if (user.safety_prefs.includes('"verified_only":true')) where.push("u.verified = 1");

  const rows = await dbAll<AnswerRow>(
    `SELECT ga.user_id, ga.question_id, ga.answer, u.name, u.age, u.photo, u.area, u.verified, u.intent
     FROM game_answers ga
     JOIN users u ON u.id = ga.user_id
     WHERE ${where.join(" AND ")}
     ORDER BY u.verified DESC, u.name ASC`,
    args,
  );

  const grouped = new Map<string, AnswerRow[]>();
  for (const row of rows) {
    const existing = grouped.get(row.user_id) || [];
    existing.push(row);
    grouped.set(row.user_id, existing);
  }

  const matches: GameMatch[] = [];
  for (const [id, answerRows] of grouped) {
    if (answerRows.length < 6) continue;
    const otherAnswers = Object.fromEntries(answerRows.map((row) => [row.question_id, row.answer]));
    const shared = sharedSignals(myAnswers, otherAnswers);
    if (!shared.length) continue;
    const first = answerRows[0];
    matches.push({
      id,
      name: first.name,
      age: first.age,
      photo: first.photo,
      area: first.area,
      verified: first.verified,
      intent: first.intent,
      shared,
      sharedCount: shared.length,
      total: GAME_QUESTIONS.length,
      planIdeas: buildPlanIdeas(shared, user.area),
    });
  }

  return matches
    .sort((a, b) => b.sharedCount - a.sharedCount || a.name.localeCompare(b.name))
    .slice(0, limit);
}

export type GameSessionSummary = {
  id: string;
  host_id: string;
  guest_id: string;
  status: string;
  created_at: string;
  other_id: string;
  other_name: string;
  other_photo: string;
  other_verified: number;
  my_guesses: number;
  other_guesses: number;
};

export async function getGameSessions(userId: string): Promise<GameSessionSummary[]> {
  return dbAll<GameSessionSummary>(
    `SELECT gs.*,
      CASE WHEN gs.host_id = ? THEN gs.guest_id ELSE gs.host_id END AS other_id,
      u.name AS other_name, u.photo AS other_photo, u.verified AS other_verified,
      (SELECT COUNT(*) FROM game_guesses gg WHERE gg.session_id = gs.id AND gg.guesser_id = ?) AS my_guesses,
      (SELECT COUNT(*) FROM game_guesses gg WHERE gg.session_id = gs.id AND gg.guesser_id = CASE WHEN gs.host_id = ? THEN gs.guest_id ELSE gs.host_id END) AS other_guesses
     FROM game_sessions gs
     JOIN users u ON u.id = CASE WHEN gs.host_id = ? THEN gs.guest_id ELSE gs.host_id END
     WHERE gs.host_id = ? OR gs.guest_id = ?
     ORDER BY gs.created_at DESC`,
    [userId, userId, userId, userId, userId, userId],
  );
}

export type GameSessionView = {
  id: string;
  host_id: string;
  guest_id: string;
  status: string;
  role: "host" | "guest";
  other: PublicUser;
  otherName: string;
  otherPhoto: string;
  otherVerified: number;
  otherArea: string;
  questions: typeof GUESS_QUESTIONS;
  myGuesses: Record<string, string>;
  myGuessCount: number;
  otherGuessCount: number;
  needsGuess: boolean;
  waiting: boolean;
  complete: boolean;
  shared: SharedSignal[];
  myCorrect: number;
  otherCorrect: number;
  planIdeas: GamePlanIdea[];
};

type SessionRow = {
  id: string;
  host_id: string;
  guest_id: string;
  status: string;
  created_at: string;
};

export async function getGameSessionView(id: string, userId: string): Promise<GameSessionView | undefined> {
  const session = await dbGet<SessionRow>(
    "SELECT * FROM game_sessions WHERE id = ? AND (host_id = ? OR guest_id = ?)",
    [id, userId, userId],
  );
  if (!session) return undefined;

  const otherId = session.host_id === userId ? session.guest_id : session.host_id;
  const other = await dbGet<PublicUser>(
    `SELECT id, name, age, gender, interested_in, city, area, bio, prompts, intent,
      photo, verified, verification_status, role, premium, safety_prefs, created_at
     FROM users WHERE id = ?`,
    [otherId],
  );
  if (!other) return undefined;

  const [hostAnswerRows, guestAnswerRows, guessRows] = await Promise.all([
    dbAll<{ question_id: string; answer: string }>(
      "SELECT question_id, answer FROM game_answers WHERE user_id = ?",
      [session.host_id],
    ),
    dbAll<{ question_id: string; answer: string }>(
      "SELECT question_id, answer FROM game_answers WHERE user_id = ?",
      [session.guest_id],
    ),
    dbAll<{ guesser_id: string; question_id: string; guess: string }>(
      "SELECT guesser_id, question_id, guess FROM game_guesses WHERE session_id = ?",
      [id],
    ),
  ]);

  const hostAnswers = Object.fromEntries(hostAnswerRows.map((row) => [row.question_id, row.answer]));
  const guestAnswers = Object.fromEntries(guestAnswerRows.map((row) => [row.question_id, row.answer]));
  const myAnswers = session.host_id === userId ? hostAnswers : guestAnswers;
  const otherAnswers = session.host_id === userId ? guestAnswers : hostAnswers;

  const myGuesses: Record<string, string> = {};
  const otherGuesses: Record<string, string> = {};
  for (const row of guessRows) {
    if (row.guesser_id === userId) myGuesses[row.question_id] = row.guess;
    else otherGuesses[row.question_id] = row.guess;
  }

  const myGuessCount = GUESS_QUESTIONS.filter((question) => myGuesses[question.id]).length;
  const otherGuessCount = GUESS_QUESTIONS.filter((question) => otherGuesses[question.id]).length;
  const complete = myGuessCount === GUESS_COUNT && otherGuessCount === GUESS_COUNT;
  const needsGuess = myGuessCount < GUESS_COUNT;
  const waiting = !needsGuess && !complete;
  const shared = sharedSignals(myAnswers, otherAnswers);

  let myCorrect = 0;
  let otherCorrect = 0;
  if (complete) {
    for (const question of GUESS_QUESTIONS) {
      if (myGuesses[question.id] === otherAnswers[question.id]) myCorrect += 1;
      if (otherGuesses[question.id] === myAnswers[question.id]) otherCorrect += 1;
    }
  }

  return {
    id: session.id,
    host_id: session.host_id,
    guest_id: session.guest_id,
    status: session.status,
    role: session.host_id === userId ? "host" : "guest",
    other,
    otherName: other.name,
    otherPhoto: other.photo,
    otherVerified: other.verified,
    otherArea: other.area,
    questions: GUESS_QUESTIONS,
    myGuesses,
    myGuessCount,
    otherGuessCount,
    needsGuess,
    waiting,
    complete,
    shared,
    myCorrect,
    otherCorrect,
    planIdeas: buildPlanIdeas(shared, other.area),
  };
}
