import { createClient, type Client, type InValue } from "@libsql/client";
import fs from "node:fs";
import path from "node:path";
import { seedDatabase } from "./seed";

const globalForDb = globalThis as unknown as {
  __plusoneClient?: Client;
  __plusoneInit?: Promise<void>;
};

function createDbClient() {
  const remoteUrl = process.env.TURSO_DATABASE_URL;
  if (remoteUrl) {
    return createClient({
      url: remoteUrl,
      authToken: process.env.TURSO_AUTH_TOKEN,
    });
  }

  const dataDir = path.join(process.cwd(), "data");
  fs.mkdirSync(dataDir, { recursive: true });
  return createClient({
    url: `file:${path.join(dataDir, "plusone.db")}`,
  });
}

export function getDb(): Client {
  if (!globalForDb.__plusoneClient) {
    globalForDb.__plusoneClient = createDbClient();
  }
  return globalForDb.__plusoneClient;
}

async function migrateAndSeed(client: Client) {
  try {
    await client.execute("PRAGMA foreign_keys = ON");
  } catch {
    // Some remote libSQL configurations do not expose PRAGMA support.
  }
  await client.executeMultiple(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      age INTEGER NOT NULL,
      gender TEXT NOT NULL,
      interested_in TEXT NOT NULL,
      city TEXT NOT NULL,
      area TEXT NOT NULL,
      bio TEXT NOT NULL DEFAULT '',
      prompts TEXT NOT NULL DEFAULT '[]',
      intent TEXT NOT NULL DEFAULT 'Dating',
      photo TEXT NOT NULL DEFAULT 'sunset',
      verified INTEGER NOT NULL DEFAULT 0,
      verification_status TEXT NOT NULL DEFAULT 'unverified',
      ph_verified INTEGER NOT NULL DEFAULT 0,
      role TEXT NOT NULL DEFAULT 'user',
      premium INTEGER NOT NULL DEFAULT 0,
      suspended INTEGER NOT NULL DEFAULT 0,
      safety_prefs TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS plans (
      id TEXT PRIMARY KEY,
      host_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL,
      venue TEXT NOT NULL,
      area TEXT NOT NULL,
      city TEXT NOT NULL,
      starts_at TEXT NOT NULL,
      budget INTEGER NOT NULL DEFAULT 0,
      group_size INTEGER NOT NULL DEFAULT 2,
      is_public INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'open',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS requests (
      id TEXT PRIMARY KEY,
      plan_id TEXT NOT NULL REFERENCES plans(id) ON DELETE CASCADE,
      requester_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      note TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TEXT NOT NULL,
      UNIQUE(plan_id, requester_id)
    );

    CREATE TABLE IF NOT EXISTS conversations (
      id TEXT PRIMARY KEY,
      plan_id TEXT NOT NULL REFERENCES plans(id) ON DELETE CASCADE,
      host_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      guest_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL,
      UNIQUE(plan_id, guest_id)
    );

    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      conversation_id TEXT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
      sender_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      body TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS dates (
      id TEXT PRIMARY KEY,
      conversation_id TEXT UNIQUE NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
      plan_id TEXT NOT NULL REFERENCES plans(id) ON DELETE CASCADE,
      host_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      guest_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      venue TEXT NOT NULL,
      starts_at TEXT NOT NULL,
      host_confirmed INTEGER NOT NULL DEFAULT 0,
      guest_confirmed INTEGER NOT NULL DEFAULT 0,
      guardian_name TEXT NOT NULL DEFAULT '',
      guardian_contact TEXT NOT NULL DEFAULT '',
      guardian_token TEXT UNIQUE NOT NULL,
      safety_complete INTEGER NOT NULL DEFAULT 0,
      checkin TEXT NOT NULL DEFAULT 'not_started',
      host_meet_again INTEGER,
      guest_meet_again INTEGER,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS reports (
      id TEXT PRIMARY KEY,
      reporter_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      reported_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      plan_id TEXT REFERENCES plans(id) ON DELETE SET NULL,
      reason TEXT NOT NULL,
      details TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'open',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS rate_limits (
      key TEXT PRIMARY KEY,
      count INTEGER NOT NULL DEFAULT 1,
      window_start INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS game_answers (
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      question_id TEXT NOT NULL,
      answer TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      PRIMARY KEY (user_id, question_id)
    );

    CREATE TABLE IF NOT EXISTS game_sessions (
      id TEXT PRIMARY KEY,
      host_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      guest_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TEXT NOT NULL,
      completed_at TEXT,
      UNIQUE(host_id, guest_id)
    );

    CREATE TABLE IF NOT EXISTS game_guesses (
      session_id TEXT NOT NULL REFERENCES game_sessions(id) ON DELETE CASCADE,
      guesser_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      question_id TEXT NOT NULL,
      guess TEXT NOT NULL,
      created_at TEXT NOT NULL,
      PRIMARY KEY (session_id, guesser_id, question_id)
    );

    CREATE TABLE IF NOT EXISTS app_meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS preference_events (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      event_type TEXT NOT NULL,
      category TEXT NOT NULL,
      area TEXT,
      budget INTEGER,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_plans_city_starts ON plans(city, starts_at, status);
    CREATE INDEX IF NOT EXISTS idx_requests_plan ON requests(plan_id, status);
    CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id, created_at);
    CREATE INDEX IF NOT EXISTS idx_reports_status ON reports(status, created_at);
    CREATE INDEX IF NOT EXISTS idx_preference_events_user ON preference_events(user_id, created_at);
    CREATE INDEX IF NOT EXISTS idx_game_answers_user ON game_answers(user_id);
    CREATE INDEX IF NOT EXISTS idx_game_sessions_host ON game_sessions(host_id, status);
    CREATE INDEX IF NOT EXISTS idx_game_sessions_guest ON game_sessions(guest_id, status);
  `);

  // Additive migration for databases created before the eLitmus pH badge.
  try {
    await client.execute("ALTER TABLE users ADD COLUMN ph_verified INTEGER NOT NULL DEFAULT 0");
  } catch {
    // The column already exists on current databases.
  }

  await seedDatabase(client);

  try {
    await client.execute(
      "UPDATE users SET ph_verified = 1 WHERE role = 'user' AND email LIKE '%@demo.com'",
    );
  } catch (error) {
    console.error("[PlusOne] pH-verified demo migration failed", error);
  }
}

export async function ensureDb(): Promise<Client> {
  const client = getDb();
  if (!globalForDb.__plusoneInit) {
    globalForDb.__plusoneInit = migrateAndSeed(client);
  }
  await globalForDb.__plusoneInit;
  return client;
}

export async function dbAll<T>(sql: string, args: InValue[] = []): Promise<T[]> {
  const client = await ensureDb();
  const result = await client.execute({ sql, args });
  return result.rows as unknown as T[];
}

export async function dbGet<T>(sql: string, args: InValue[] = []): Promise<T | undefined> {
  const rows = await dbAll<T>(sql, args);
  return rows[0];
}

export async function dbRun(sql: string, args: InValue[] = []) {
  const client = await ensureDb();
  return client.execute({ sql, args });
}
