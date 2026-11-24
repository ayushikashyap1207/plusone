import { getDb } from "./db";
import type {
  Conversation,
  DateRecord,
  Message,
  PlanRequest,
  PlanWithHost,
  PublicUser,
  Report,
  User,
} from "./types";

export function getUserById(id: string) {
  return getDb().prepare("SELECT * FROM users WHERE id = ?").get(id) as User | undefined;
}

export function getDemoUserByEmail(email: string) {
  return getDb().prepare("SELECT * FROM users WHERE email = ?").get(email) as User | undefined;
}

export type DateView = DateRecord & {
  host_name: string;
  host_photo: string;
  host_verified: number;
  guest_name: string;
  guest_photo: string;
  guest_verified: number;
  plan_title: string;
  plan_description: string;
  plan_area: string;
  plan_is_public: number;
};

const planSelect = `
  SELECT
    p.*,
    u.name AS host_name,
    u.photo AS host_photo,
    u.verified AS host_verified,
    u.age AS host_age,
    u.area AS host_area,
    r.id AS request_id,
    r.status AS request_status,
    c.id AS conversation_id
  FROM plans p
  JOIN users u ON u.id = p.host_id
  LEFT JOIN requests r ON r.plan_id = p.id AND r.requester_id = ?
  LEFT JOIN conversations c ON c.plan_id = p.id AND c.guest_id = ?
`;

export function getFeedPlans(
  user: User,
  filters: { category?: string; budget?: string; q?: string } = {},
): PlanWithHost[] {
  const where: string[] = [
    "p.city = ?",
    "p.status = 'open'",
    "p.host_id != ?",
    "p.starts_at >= ?",
    "p.is_public = 1",
  ];
  const params: Array<string | number> = [user.id, user.id, user.city, user.id, new Date().toISOString()];

  if (filters.category && filters.category !== "All") {
    where.push("p.category = ?");
    params.push(filters.category);
  }
  if (filters.budget && filters.budget !== "any") {
    where.push("p.budget <= ?");
    params.push(Number(filters.budget));
  }
  if (filters.q) {
    where.push("(p.title LIKE ? OR p.venue LIKE ? OR p.area LIKE ?)");
    const term = `%${filters.q}%`;
    params.push(term, term, term);
  }
  if (user.safety_prefs.includes('"verified_only":true')) {
    where.push("u.verified = 1");
  }

  return getDb()
    .prepare(`${planSelect} WHERE ${where.join(" AND ")} ORDER BY p.starts_at ASC LIMIT 40`)
    .all(...params) as PlanWithHost[];
}

export function getPlanById(id: string, userId: string): PlanWithHost | undefined {
  return getDb()
    .prepare(`${planSelect} WHERE p.id = ?`)
    .get(userId, userId, id) as PlanWithHost | undefined;
}

export function getMyHostedPlans(userId: string) {
  return getDb()
    .prepare(
      `SELECT p.*,
        (SELECT COUNT(*) FROM requests r WHERE r.plan_id = p.id AND r.status = 'pending') AS pending_count,
        (SELECT COUNT(*) FROM requests r WHERE r.plan_id = p.id AND r.status = 'accepted') AS accepted_count
       FROM plans p WHERE p.host_id = ? ORDER BY p.starts_at ASC`,
    )
    .all(userId) as Array<
    PlanWithHost & { pending_count: number; accepted_count: number }
  >;
}

export function getIncomingRequests(userId: string): PlanRequest[] {
  return getDb()
    .prepare(
      `SELECT r.*, p.title AS plan_title, p.starts_at AS plan_starts_at, p.venue AS plan_venue,
        u.name AS requester_name, u.age AS requester_age, u.photo AS requester_photo,
        u.verified AS requester_verified
       FROM requests r
       JOIN plans p ON p.id = r.plan_id
       JOIN users u ON u.id = r.requester_id
       WHERE p.host_id = ? AND r.status = 'pending'
       ORDER BY r.created_at DESC`,
    )
    .all(userId) as PlanRequest[];
}

export function getOutgoingRequests(userId: string): PlanRequest[] {
  return getDb()
    .prepare(
      `SELECT r.*, p.title AS plan_title, p.starts_at AS plan_starts_at, p.venue AS plan_venue,
        u.name AS host_name, u.photo AS host_photo
       FROM requests r
       JOIN plans p ON p.id = r.plan_id
       JOIN users u ON u.id = p.host_id
       WHERE r.requester_id = ?
       ORDER BY r.created_at DESC`,
    )
    .all(userId) as PlanRequest[];
}

export function getRequestWithPlan(id: string) {
  return getDb()
    .prepare(
      `SELECT r.*, p.host_id, p.title AS plan_title, p.venue AS plan_venue, p.starts_at AS plan_starts_at
       FROM requests r JOIN plans p ON p.id = r.plan_id WHERE r.id = ?`,
    )
    .get(id) as
    | (PlanRequest & {
        host_id: string;
        plan_venue: string;
        plan_starts_at: string;
      })
    | undefined;
}

export function getConversations(userId: string): Conversation[] {
  return getDb()
    .prepare(
      `SELECT c.*, p.title AS plan_title, p.venue AS plan_venue, p.starts_at AS plan_starts_at,
        CASE WHEN c.host_id = ? THEN c.guest_id ELSE c.host_id END AS other_id,
        u.name AS other_name, u.photo AS other_photo, u.verified AS other_verified,
        (SELECT m.body FROM messages m WHERE m.conversation_id = c.id ORDER BY m.created_at DESC LIMIT 1) AS last_message,
        (SELECT m.created_at FROM messages m WHERE m.conversation_id = c.id ORDER BY m.created_at DESC LIMIT 1) AS last_message_at,
        (SELECT d.id FROM dates d WHERE d.conversation_id = c.id LIMIT 1) AS date_id
       FROM conversations c
       JOIN plans p ON p.id = c.plan_id
       JOIN users u ON u.id = CASE WHEN c.host_id = ? THEN c.guest_id ELSE c.host_id END
       WHERE c.host_id = ? OR c.guest_id = ?
       ORDER BY COALESCE(last_message_at, c.created_at) DESC`,
    )
    .all(userId, userId, userId, userId) as Conversation[];
}

export function getConversationById(id: string, userId: string): Conversation | undefined {
  return getDb()
    .prepare(
      `SELECT c.*, p.title AS plan_title, p.venue AS plan_venue, p.starts_at AS plan_starts_at,
        CASE WHEN c.host_id = ? THEN c.guest_id ELSE c.host_id END AS other_id,
        u.name AS other_name, u.photo AS other_photo, u.verified AS other_verified,
        (SELECT d.id FROM dates d WHERE d.conversation_id = c.id LIMIT 1) AS date_id
       FROM conversations c
       JOIN plans p ON p.id = c.plan_id
       JOIN users u ON u.id = CASE WHEN c.host_id = ? THEN c.guest_id ELSE c.host_id END
       WHERE c.id = ? AND (c.host_id = ? OR c.guest_id = ?)`,
    )
    .get(userId, userId, id, userId, userId) as Conversation | undefined;
}

export function getMessages(conversationId: string): Message[] {
  return getDb()
    .prepare(
      `SELECT m.*, u.name AS sender_name
       FROM messages m JOIN users u ON u.id = m.sender_id
       WHERE m.conversation_id = ? ORDER BY m.created_at ASC`,
    )
    .all(conversationId) as Message[];
}

export function getDateByConversation(conversationId: string) {
  return getDb()
    .prepare("SELECT * FROM dates WHERE conversation_id = ?")
    .get(conversationId) as DateRecord | undefined;
}

export function getDateById(id: string, userId: string): DateView | undefined {
  return getDb()
    .prepare(
      `SELECT d.*, h.name AS host_name, h.photo AS host_photo, h.verified AS host_verified,
        g.name AS guest_name, g.photo AS guest_photo, g.verified AS guest_verified,
        p.title AS plan_title, p.description AS plan_description, p.area AS plan_area, p.is_public AS plan_is_public
       FROM dates d
       JOIN users h ON h.id = d.host_id
       JOIN users g ON g.id = d.guest_id
       JOIN plans p ON p.id = d.plan_id
       WHERE d.id = ? AND (d.host_id = ? OR d.guest_id = ?)`,
    )
    .get(id, userId, userId) as DateView | undefined;
}

export function getGuardianDate(token: string): DateView | undefined {
  return getDb()
    .prepare(
      `SELECT d.*, h.name AS host_name, h.photo AS host_photo, h.verified AS host_verified,
        g.name AS guest_name, g.photo AS guest_photo, g.verified AS guest_verified,
        p.title AS plan_title, p.description AS plan_description, p.area AS plan_area, p.is_public AS plan_is_public
       FROM dates d
       JOIN users h ON h.id = d.host_id
       JOIN users g ON g.id = d.guest_id
       JOIN plans p ON p.id = d.plan_id
       WHERE d.guardian_token = ?`,
    )
    .get(token) as DateView | undefined;
}

export function getMyDates(userId: string) {
  return getDb()
    .prepare(
      `SELECT d.*, p.title AS plan_title, 
        CASE WHEN d.host_id = ? THEN g.name ELSE h.name END AS other_name,
        CASE WHEN d.host_id = ? THEN g.photo ELSE h.photo END AS other_photo
       FROM dates d
       JOIN plans p ON p.id = d.plan_id
       JOIN users h ON h.id = d.host_id
       JOIN users g ON g.id = d.guest_id
       WHERE d.host_id = ? OR d.guest_id = ?
       ORDER BY d.starts_at DESC`,
    )
    .all(userId, userId, userId, userId) as Array<
    DateRecord & { plan_title: string; other_name: string; other_photo: string }
  >;
}

export function getPublicProfile(id: string): PublicUser | undefined {
  const user = getDb()
    .prepare(
      `SELECT id, name, age, gender, interested_in, city, area, bio, prompts, intent,
        photo, verified, verification_status, role, premium, safety_prefs, created_at
       FROM users WHERE id = ?`,
    )
    .get(id) as PublicUser | undefined;
  return user;
}

export function getAdminData() {
  const db = getDb();
  const users = db
    .prepare(
      `SELECT u.*,
        (SELECT COUNT(*) FROM plans p WHERE p.host_id = u.id) AS plan_count,
        (SELECT COUNT(*) FROM reports r WHERE r.reported_user_id = u.id AND r.status = 'open') AS open_reports
       FROM users u ORDER BY u.created_at DESC`,
    )
    .all() as Array<User & { plan_count: number; open_reports: number }>;

  const reports = db
    .prepare(
      `SELECT r.*, rep.name AS reporter_name, reported.name AS reported_name, p.title AS plan_title
       FROM reports r
       JOIN users rep ON rep.id = r.reporter_id
       JOIN users reported ON reported.id = r.reported_user_id
       LEFT JOIN plans p ON p.id = r.plan_id
       ORDER BY CASE WHEN r.status = 'open' THEN 0 ELSE 1 END, r.created_at DESC`,
    )
    .all() as Report[];

  const stats = {
    users: (db.prepare("SELECT COUNT(*) AS n FROM users").get() as { n: number }).n,
    verified: (db.prepare("SELECT COUNT(*) AS n FROM users WHERE verified = 1").get() as { n: number }).n,
    plans: (db.prepare("SELECT COUNT(*) AS n FROM plans").get() as { n: number }).n,
    dates: (db.prepare("SELECT COUNT(*) AS n FROM dates").get() as { n: number }).n,
    openReports: (db.prepare("SELECT COUNT(*) AS n FROM reports WHERE status = 'open'").get() as { n: number }).n,
    pendingVerification: (
      db.prepare("SELECT COUNT(*) AS n FROM users WHERE verification_status = 'pending'").get() as {
        n: number;
      }
    ).n,
  };

  return { users, reports, stats };
}

export function getAdminPlans() {
  return getDb()
    .prepare(
      `SELECT p.*, u.name AS host_name,
        (SELECT COUNT(*) FROM requests r WHERE r.plan_id = p.id AND r.status = 'pending') AS pending_count
       FROM plans p JOIN users u ON u.id = p.host_id ORDER BY p.starts_at DESC LIMIT 30`,
    )
    .all() as Array<PlanWithHost & { plan_count?: number; pending_count: number }>;
}
