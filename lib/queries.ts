import { dbAll, dbGet } from "./db";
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

export async function getUserById(id: string) {
  return dbGet<User>("SELECT * FROM users WHERE id = ?", [id]);
}

export async function getDemoUserByEmail(email: string) {
  return dbGet<User>("SELECT * FROM users WHERE email = ?", [email]);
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
  plan_category: string;
  plan_is_public: number;
};

const planSelect = `
  SELECT
    p.*,
    u.name AS host_name,
    u.photo AS host_photo,
    u.verified AS host_verified,
    u.ph_verified AS host_ph_verified,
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

export async function getFeedPlans(
  user: User,
  filters: { category?: string; budget?: string; q?: string } = {},
): Promise<PlanWithHost[]> {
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

  return dbAll<PlanWithHost>(
    `${planSelect} WHERE ${where.join(" AND ")} ORDER BY p.starts_at ASC LIMIT 40`,
    params,
  );
}

export async function getPlanById(id: string, userId: string): Promise<PlanWithHost | undefined> {
  return dbGet<PlanWithHost>(`${planSelect} WHERE p.id = ?`, [userId, userId, id]);
}

export async function getMyHostedPlans(userId: string) {
  return dbAll<PlanWithHost & { pending_count: number; accepted_count: number }>(
    `SELECT p.*,
      (SELECT COUNT(*) FROM requests r WHERE r.plan_id = p.id AND r.status = 'pending') AS pending_count,
      (SELECT COUNT(*) FROM requests r WHERE r.plan_id = p.id AND r.status = 'accepted') AS accepted_count
     FROM plans p WHERE p.host_id = ? ORDER BY p.starts_at ASC`,
    [userId],
  );
}

export async function getIncomingRequests(userId: string): Promise<PlanRequest[]> {
  return dbAll<PlanRequest>(
    `SELECT r.*, p.title AS plan_title, p.starts_at AS plan_starts_at, p.venue AS plan_venue,
      u.name AS requester_name, u.age AS requester_age, u.photo AS requester_photo,
      u.verified AS requester_verified
     FROM requests r
     JOIN plans p ON p.id = r.plan_id
     JOIN users u ON u.id = r.requester_id
     WHERE p.host_id = ? AND r.status = 'pending'
     ORDER BY r.created_at DESC`,
    [userId],
  );
}

export async function getOutgoingRequests(userId: string): Promise<PlanRequest[]> {
  return dbAll<PlanRequest>(
    `SELECT r.*, p.title AS plan_title, p.starts_at AS plan_starts_at, p.venue AS plan_venue,
      u.name AS host_name, u.photo AS host_photo
     FROM requests r
     JOIN plans p ON p.id = r.plan_id
     JOIN users u ON u.id = p.host_id
     WHERE r.requester_id = ?
     ORDER BY r.created_at DESC`,
    [userId],
  );
}

export async function getRequestWithPlan(id: string) {
  return dbGet<
    PlanRequest & {
      host_id: string;
      plan_venue: string;
      plan_starts_at: string;
    }
  >(
    `SELECT r.*, p.host_id, p.title AS plan_title, p.venue AS plan_venue, p.starts_at AS plan_starts_at
     FROM requests r JOIN plans p ON p.id = r.plan_id WHERE r.id = ?`,
    [id],
  );
}

export async function getConversations(userId: string): Promise<Conversation[]> {
  return dbAll<Conversation>(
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
    [userId, userId, userId, userId],
  );
}

export async function getConversationById(id: string, userId: string): Promise<Conversation | undefined> {
  return dbGet<Conversation>(
    `SELECT c.*, p.title AS plan_title, p.venue AS plan_venue, p.starts_at AS plan_starts_at,
      CASE WHEN c.host_id = ? THEN c.guest_id ELSE c.host_id END AS other_id,
      u.name AS other_name, u.photo AS other_photo, u.verified AS other_verified,
      (SELECT d.id FROM dates d WHERE d.conversation_id = c.id LIMIT 1) AS date_id
     FROM conversations c
     JOIN plans p ON p.id = c.plan_id
     JOIN users u ON u.id = CASE WHEN c.host_id = ? THEN c.guest_id ELSE c.host_id END
     WHERE c.id = ? AND (c.host_id = ? OR c.guest_id = ?)`,
    [userId, userId, id, userId, userId],
  );
}

export async function getMessages(conversationId: string): Promise<Message[]> {
  return dbAll<Message>(
    `SELECT m.*, u.name AS sender_name
     FROM messages m JOIN users u ON u.id = m.sender_id
     WHERE m.conversation_id = ? ORDER BY m.created_at ASC`,
    [conversationId],
  );
}

export async function getDateByConversation(conversationId: string) {
  return dbGet<DateRecord>("SELECT * FROM dates WHERE conversation_id = ?", [conversationId]);
}

export async function getDateById(id: string, userId: string): Promise<DateView | undefined> {
  return dbGet<DateView>(
    `SELECT d.*, h.name AS host_name, h.photo AS host_photo, h.verified AS host_verified,
      g.name AS guest_name, g.photo AS guest_photo, g.verified AS guest_verified,
      p.title AS plan_title, p.description AS plan_description, p.area AS plan_area, p.category AS plan_category, p.is_public AS plan_is_public
     FROM dates d
     JOIN users h ON h.id = d.host_id
     JOIN users g ON g.id = d.guest_id
     JOIN plans p ON p.id = d.plan_id
     WHERE d.id = ? AND (d.host_id = ? OR d.guest_id = ?)`,
    [id, userId, userId],
  );
}

export async function getGuardianDate(token: string): Promise<DateView | undefined> {
  return dbGet<DateView>(
    `SELECT d.*, h.name AS host_name, h.photo AS host_photo, h.verified AS host_verified,
      g.name AS guest_name, g.photo AS guest_photo, g.verified AS guest_verified,
      p.title AS plan_title, p.description AS plan_description, p.area AS plan_area, p.category AS plan_category, p.is_public AS plan_is_public
     FROM dates d
     JOIN users h ON h.id = d.host_id
     JOIN users g ON g.id = d.guest_id
     JOIN plans p ON p.id = d.plan_id
     WHERE d.guardian_token = ?`,
    [token],
  );
}

export async function getMyDates(userId: string) {
  return dbAll<DateRecord & { plan_title: string; plan_category: string; other_name: string; other_photo: string }>(
    `SELECT d.*, p.title AS plan_title, p.category AS plan_category,
      CASE WHEN d.host_id = ? THEN g.name ELSE h.name END AS other_name,
      CASE WHEN d.host_id = ? THEN g.photo ELSE h.photo END AS other_photo
     FROM dates d
     JOIN plans p ON p.id = d.plan_id
     JOIN users h ON h.id = d.host_id
     JOIN users g ON g.id = d.guest_id
     WHERE d.host_id = ? OR d.guest_id = ?
     ORDER BY d.starts_at DESC`,
    [userId, userId, userId, userId],
  );
}

export async function getPublicProfile(id: string): Promise<PublicUser | undefined> {
  return dbGet<PublicUser>(
    `SELECT id, name, age, gender, interested_in, city, area, bio, prompts, intent,
      photo, verified, verification_status, ph_verified, role, premium, safety_prefs, created_at
     FROM users WHERE id = ?`,
    [id],
  );
}

export async function getAdminData() {
  const [users, reports, userCount, verifiedCount, planCount, dateCount, openReports, pendingVerification] =
    await Promise.all([
      dbAll<User & { plan_count: number; open_reports: number }>(
        `SELECT u.*,
          (SELECT COUNT(*) FROM plans p WHERE p.host_id = u.id) AS plan_count,
          (SELECT COUNT(*) FROM reports r WHERE r.reported_user_id = u.id AND r.status = 'open') AS open_reports
         FROM users u ORDER BY u.created_at DESC`,
      ),
      dbAll<Report>(
        `SELECT r.*, rep.name AS reporter_name, reported.name AS reported_name, p.title AS plan_title
         FROM reports r
         JOIN users rep ON rep.id = r.reporter_id
         JOIN users reported ON reported.id = r.reported_user_id
         LEFT JOIN plans p ON p.id = r.plan_id
         ORDER BY CASE WHEN r.status = 'open' THEN 0 ELSE 1 END, r.created_at DESC`,
      ),
      dbGet<{ n: number }>("SELECT COUNT(*) AS n FROM users"),
      dbGet<{ n: number }>("SELECT COUNT(*) AS n FROM users WHERE verified = 1"),
      dbGet<{ n: number }>("SELECT COUNT(*) AS n FROM plans"),
      dbGet<{ n: number }>("SELECT COUNT(*) AS n FROM dates"),
      dbGet<{ n: number }>("SELECT COUNT(*) AS n FROM reports WHERE status = 'open'"),
      dbGet<{ n: number }>("SELECT COUNT(*) AS n FROM users WHERE verification_status = 'pending'"),
    ]);

  return {
    users,
    reports,
    stats: {
      users: Number(userCount?.n ?? 0),
      verified: Number(verifiedCount?.n ?? 0),
      plans: Number(planCount?.n ?? 0),
      dates: Number(dateCount?.n ?? 0),
      openReports: Number(openReports?.n ?? 0),
      pendingVerification: Number(pendingVerification?.n ?? 0),
    },
  };
}

export async function getAdminPlans() {
  return dbAll<PlanWithHost & { plan_count?: number; pending_count: number }>(
    `SELECT p.*, u.name AS host_name,
      (SELECT COUNT(*) FROM requests r WHERE r.plan_id = p.id AND r.status = 'pending') AS pending_count
     FROM plans p JOIN users u ON u.id = p.host_id ORDER BY p.starts_at DESC LIMIT 30`,
  );
}
