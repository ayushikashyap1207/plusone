import { ensureDb } from "./db";
import { seedDatabase } from "./seed";

/**
 * Restores the public demo to the same starting state every time.
 * Only call this when DEMO_MODE is enabled.
 */
export async function resetDemoData() {
  const client = await ensureDb();
  const tx = await client.transaction("write");

  try {
    // Delete in dependency order. The seed puts every demo account back.
    await tx.execute("DELETE FROM game_guesses");
    await tx.execute("DELETE FROM game_sessions");
    await tx.execute("DELETE FROM dates");
    await tx.execute("DELETE FROM messages");
    await tx.execute("DELETE FROM conversations");
    await tx.execute("DELETE FROM requests");
    await tx.execute("DELETE FROM reports");
    await tx.execute("DELETE FROM plans");
    await tx.execute("DELETE FROM game_answers");
    await tx.execute("DELETE FROM rate_limits");
    await tx.execute("DELETE FROM users");
    await tx.execute("DELETE FROM app_meta WHERE key = 'seed'");
    await tx.commit();
  } catch (error) {
    await tx.rollback();
    throw error;
  }

  await seedDatabase(client);
}
