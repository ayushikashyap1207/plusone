import { randomUUID } from "node:crypto";
import { dbAll, dbRun } from "./db";

export async function recordPreferenceEvent(input: {
  userId: string;
  category: string;
  area?: string;
  budget?: number;
  eventType?: string;
}) {
  await dbRun(
    `INSERT INTO preference_events (id, user_id, event_type, category, area, budget, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      `pref_${randomUUID()}`,
      input.userId,
      input.eventType || "plan_selected",
      input.category,
      input.area || null,
      input.budget ?? null,
      new Date().toISOString(),
    ],
  );
}

export async function getPreferenceCategories(userId: string, limit = 5): Promise<string[]> {
  const rows = await dbAll<{ category: string; n: number }>(
    `SELECT category,
       SUM(CASE WHEN event_type IN ('date_feedback_negative', 'plan_reported') THEN -1 ELSE 1 END) AS n
     FROM preference_events
     WHERE user_id = ? AND created_at >= ?
     GROUP BY category
     HAVING n > 0
     ORDER BY n DESC
     LIMIT ?`,
    [userId, new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(), limit],
  );
  return rows.map((row) => row.category);
}
