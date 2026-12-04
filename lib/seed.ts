import type { Client, InStatement } from "@libsql/client";
import { hashSync } from "bcryptjs";

const DEMO_PASSWORD = "demo1234";

type SeedUser = {
  id: string;
  email: string;
  name: string;
  age: number;
  gender: string;
  interested_in: string;
  city: string;
  area: string;
  bio: string;
  prompts: string[];
  intent: string;
  photo: string;
  verified: number;
  verification_status: "unverified" | "pending" | "verified";
  role: "user" | "admin";
  premium: number;
};

const users: SeedUser[] = [
  {
    id: "u_aarav",
    email: "aarav@demo.com",
    name: "Aarav Mehta",
    age: 24,
    gender: "man",
    interested_in: "women",
    city: "Bengaluru",
    area: "Indiranagar",
    bio: "Backend developer, three months into Bengaluru, still looking for my go-to filter coffee place. I like long walks and short menus.",
    prompts: [
      "My current chapter: Learning that 'just 2 km away' means 40 minutes in traffic.",
      "My ideal Sunday: A used-book store, a strong coffee, and no plan after 6 pm.",
      "A first I want to have: Make something lopsided at a pottery class.",
    ],
    intent: "Long-term, open to friends first",
    photo: "sunset",
    verified: 1,
    verification_status: "verified",
    role: "user",
    premium: 0,
  },
  {
    id: "u_meera",
    email: "meera@demo.com",
    name: "Meera Iyer",
    age: 25,
    gender: "woman",
    interested_in: "men",
    city: "Bengaluru",
    area: "Indiranagar",
    bio: "Product designer. I collect postcards, overwater plants, and plan dates that are not another dinner interview.",
    prompts: [
      "My current chapter: Designing things people ignore until they break.",
      "My ideal Sunday: A long breakfast, a gallery, and a walk without a destination.",
      "A first I want to have: Try the pottery wheel and laugh at the result.",
    ],
    intent: "Dating with intention",
    photo: "ocean",
    verified: 1,
    verification_status: "verified",
    role: "user",
    premium: 1,
  },
  {
    id: "u_kabir",
    email: "kabir@demo.com",
    name: "Kabir Shah",
    age: 26,
    gender: "man",
    interested_in: "women",
    city: "Bengaluru",
    area: "Koramangala",
    bio: "Comedy, running, and overpriced coffee. I will absolutely laugh at my own jokes.",
    prompts: [
      "My current chapter: Training for a 10k and a better set.",
      "My ideal Sunday: A run before sunrise, then a nap I refuse to apologise for.",
      "A first I want to have: Watch a friend bomb at an open mic, then buy them a dosa.",
    ],
    intent: "Dating, open to something real",
    photo: "night",
    verified: 1,
    verification_status: "verified",
    role: "user",
    premium: 0,
  },
  {
    id: "u_ananya",
    email: "ananya@demo.com",
    name: "Ananya Rao",
    age: 24,
    gender: "woman",
    interested_in: "men",
    city: "Bengaluru",
    area: "HSR Layout",
    bio: "Book editor. I dog-ear pages and have opinions about chai. Ask me for a recommendation.",
    prompts: [
      "My current chapter: Editing other people's sentences and rewriting my own Sundays.",
      "My ideal Sunday: A bookstore, a bench, and no notifications.",
      "A first I want to have: Find a tiny bookshop I have never noticed before.",
    ],
    intent: "Long-term, open to friends first",
    photo: "meadow",
    verified: 1,
    verification_status: "verified",
    role: "user",
    premium: 0,
  },
  {
    id: "u_riya",
    email: "riya@demo.com",
    name: "Riya Sen",
    age: 25,
    gender: "woman",
    interested_in: "men",
    city: "Bengaluru",
    area: "Jayanagar",
    bio: "Food writer and professional over-orderer. I know a place for every mood.",
    prompts: [
      "My current chapter: Writing about food without eating my notes.",
      "My ideal Sunday: A food street, a shared plate, and a walk home.",
      "A first I want to have: Find the best dosa within walking distance.",
    ],
    intent: "Dating with intention",
    photo: "clay",
    verified: 1,
    verification_status: "verified",
    role: "user",
    premium: 0,
  },
  {
    id: "u_arjun",
    email: "arjun@demo.com",
    name: "Arjun Nair",
    age: 27,
    gender: "man",
    interested_in: "women",
    city: "Bengaluru",
    area: "Whitefield",
    bio: "Consultant who likes trees more than meetings. Early mornings, long walks, terrible puns.",
    prompts: [
      "My current chapter: Learning to leave my laptop at home on weekends.",
      "My ideal Sunday: A sunrise walk and a breakfast I did not cook.",
      "A first I want to have: Spot a kingfisher without scaring it away.",
    ],
    intent: "Long-term",
    photo: "forest",
    verified: 1,
    verification_status: "verified",
    role: "user",
    premium: 1,
  },
  {
    id: "u_naina",
    email: "naina@demo.com",
    name: "Naina Kapoor",
    age: 23,
    gender: "woman",
    interested_in: "men",
    city: "Bengaluru",
    area: "Indiranagar",
    bio: "Marketing associate, new to the city, collecting recommendations and plants.",
    prompts: [
      "My current chapter: My first job and my first tiny apartment.",
      "My ideal Sunday: A market browse and a new recipe.",
      "A first I want to have: Host a dinner for more than two people.",
    ],
    intent: "Dating, open to friends first",
    photo: "rose",
    verified: 0,
    verification_status: "pending",
    role: "user",
    premium: 0,
  },
  {
    id: "u_dev",
    email: "dev@demo.com",
    name: "Dev Malhotra",
    age: 25,
    gender: "man",
    interested_in: "women",
    city: "Bengaluru",
    area: "HSR Layout",
    bio: "Data analyst. Board games, bad puns, and a suspiciously strong opinion about pizza.",
    prompts: [
      "My current chapter: Learning that dashboards do not count as a personality.",
      "My ideal Sunday: A board game, a shared pizza, and a rematch.",
      "A first I want to have: Win at Catan without being annoying about it.",
    ],
    intent: "Dating with intention",
    photo: "sand",
    verified: 0,
    verification_status: "unverified",
    role: "user",
    premium: 0,
  },
  {
    id: "u_isha",
    email: "isha@demo.com",
    name: "Isha Menon",
    age: 26,
    gender: "woman",
    interested_in: "men",
    city: "Bengaluru",
    area: "Koramangala",
    bio: "Architect. I notice buildings, bad lighting, and people who are kind to waiters.",
    prompts: [
      "My current chapter: Designing a library I will never get to visit.",
      "My ideal Sunday: Sketching in a park and pretending I am not people-watching.",
      "A first I want to have: Draw a stranger's portrait without asking.",
    ],
    intent: "Long-term",
    photo: "sky",
    verified: 1,
    verification_status: "verified",
    role: "user",
    premium: 0,
  },
  {
    id: "u_admin",
    email: "admin@demo.com",
    name: "PlusOne Admin",
    age: 30,
    gender: "other",
    interested_in: "everyone",
    city: "Bengaluru",
    area: "Bengaluru",
    bio: "Trust and safety desk. Not here to date; here to keep things human.",
    prompts: [],
    intent: "Admin",
    photo: "lilac",
    verified: 1,
    verification_status: "verified",
    role: "admin",
    premium: 0,
  },
];

const daysFromNow = (offset: number, hour: number, minute = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
};

const nowMinus = (days: number) => daysFromNow(-days, 10, 0);

const gameSessions = [
  {
    id: "gs_demo_aarav_meera",
    host_id: "u_aarav",
    guest_id: "u_meera",
    status: "pending",
    created_at: nowMinus(1),
  },
];

const plans = [
  {
    id: "p_meera_pottery",
    host_id: "u_meera",
    title: "Make something lopsided at a pottery class",
    description:
      "I booked a beginner's wheel-throwing slot and I am fully prepared to be bad at it. Filter coffee after if we survive. No pressure to be good at art.",
    category: "Creative",
    venue: "Clay & Cup Studio",
    area: "Indiranagar",
    starts_at: daysFromNow(2, 16, 0),
    budget: 450,
    status: "open",
  },
  {
    id: "p_kabir_comedy",
    host_id: "u_kabir",
    title: "Comedy open mic, terrible seats, great stories",
    description:
      "A tiny room above a cafe, six comics, and one drink. I know two of the comics. We can leave after the first set if it is bad.",
    category: "Music",
    venue: "The Laughing Door",
    area: "Koramangala",
    starts_at: daysFromNow(3, 19, 30),
    budget: 300,
    status: "open",
  },
  {
    id: "p_ananya_books",
    host_id: "u_ananya",
    title: "Bookstore browse + chai",
    description:
      "I want to find a book with a terrible cover and a great first page. You bring your recommendation, I will bring mine. Chai after.",
    category: "Books",
    venue: "Blossom Book House",
    area: "Church Street",
    starts_at: daysFromNow(4, 17, 0),
    budget: 200,
    status: "open",
  },
  {
    id: "p_riya_food",
    host_id: "u_riya",
    title: "Sunday food walk in Jayanagar",
    description:
      "Three stops, one shared plate at each, and a walk between. I have a route. You have veto power over at least one stop.",
    category: "Food",
    venue: "4th Block Food Street",
    area: "Jayanagar",
    starts_at: daysFromNow(5, 11, 0),
    budget: 400,
    status: "open",
  },
  {
    id: "p_arjun_walk",
    host_id: "u_arjun",
    title: "Sunrise walk at Lalbagh",
    description:
      "Gates open early. I know a quiet loop, a good tree, and a breakfast place nearby. We can be back before the city wakes up.",
    category: "Outdoors",
    venue: "Lalbagh West Gate",
    area: "Mavalli",
    starts_at: daysFromNow(6, 6, 30),
    budget: 0,
    status: "open",
  },
  {
    id: "p_dev_games",
    host_id: "u_dev",
    title: "Board games + pizza, low stakes",
    description:
      "I am testing a new two-player game. If it is bad, we order pizza and make fun of it. If it is good, rematch.",
    category: "Games",
    venue: "Game Theory Cafe",
    area: "HSR Layout",
    starts_at: daysFromNow(2, 18, 0),
    budget: 500,
    status: "open",
  },
  {
    id: "p_aarav_coffee",
    host_id: "u_aarav",
    title: "Filter coffee crawl in Indiranagar",
    description:
      "Two cafes, one strong opinion each. I am looking for the best filter coffee within a 20-minute walk. You bring the second opinion.",
    category: "Food",
    venue: "Third Wave Coffee, Indiranagar",
    area: "Indiranagar",
    starts_at: daysFromNow(3, 10, 0),
    budget: 300,
    status: "open",
  },
  {
    id: "p_naina_market",
    host_id: "u_naina",
    title: "Sunday market browse",
    description:
      "I am new here and want to find the Sunday market everyone keeps mentioning. We can pick one stall and buy something tiny.",
    category: "Outdoors",
    venue: "Indiranagar 100ft Road",
    area: "Indiranagar",
    starts_at: daysFromNow(4, 10, 0),
    budget: 0,
    status: "open",
  },
  {
    id: "p_meera_film",
    host_id: "u_meera",
    title: "Indie film screening at Suchitra",
    description:
      "A restored print, subtitles, and a post-film argument about the ending. I will defend the ending even if it was bad.",
    category: "Film",
    venue: "Suchitra Film Society",
    area: "Banashankari",
    starts_at: daysFromNow(8, 18, 30),
    budget: 250,
    status: "open",
  },
  {
    id: "p_isha_sketch",
    host_id: "u_isha",
    title: "Sketching at Cubbon Park",
    description:
      "Bring a notebook and no talent. I will bring spare pencils. We can sit near the Queen's Statue and people-watch.",
    category: "Creative",
    venue: "Cubbon Park, near Queen's Statue",
    area: "Cubbon Park",
    starts_at: daysFromNow(-2, 9, 0),
    budget: 0,
    status: "completed",
  },
];

const requests = [
  {
    id: "r_naina_aarav",
    plan_id: "p_aarav_coffee",
    requester_id: "u_naina",
    note: "I am new to Indiranagar and would love a coffee recommendation. I promise not to order a milkshake.",
    status: "pending",
    created_at: nowMinus(1),
  },
  {
    id: "r_ananya_kabir",
    plan_id: "p_kabir_comedy",
    requester_id: "u_ananya",
    note: "I can be there by 7:15. I will laugh at the bad sets too.",
    status: "pending",
    created_at: nowMinus(1),
  },
  {
    id: "r_aarav_isha",
    plan_id: "p_isha_sketch",
    requester_id: "u_aarav",
    note: "I can bring coffee and a very amateur sketchbook.",
    status: "accepted",
    created_at: nowMinus(5),
  },
];

const conversations = [
  {
    id: "c_aarav_isha",
    plan_id: "p_isha_sketch",
    host_id: "u_isha",
    guest_id: "u_aarav",
    created_at: nowMinus(5),
  },
];

const messages = [
  {
    id: "m_1",
    conversation_id: "c_aarav_isha",
    sender_id: "u_isha",
    body: "Hey! Cubbon Park at 9 works for me. I’ll bring my sketchbook and terrible pencils.",
    created_at: nowMinus(4),
  },
  {
    id: "m_2",
    conversation_id: "c_aarav_isha",
    sender_id: "u_aarav",
    body: "Perfect. I’ll bring coffee. If it rains, we can shelter under the big tree.",
    created_at: nowMinus(4),
  },
  {
    id: "m_3",
    conversation_id: "c_aarav_isha",
    sender_id: "u_isha",
    body: "Deal. Also, I added my friend as a guardian—just doing the safety card.",
    created_at: nowMinus(3),
  },
  {
    id: "m_4",
    conversation_id: "c_aarav_isha",
    sender_id: "u_aarav",
    body: "Same. See you Sunday.",
    created_at: nowMinus(3),
  },
];

const dates = [
  {
    id: "d_aarav_isha",
    conversation_id: "c_aarav_isha",
    plan_id: "p_isha_sketch",
    host_id: "u_isha",
    guest_id: "u_aarav",
    venue: "Cubbon Park, near Queen's Statue",
    starts_at: daysFromNow(-2, 9, 0),
    host_confirmed: 1,
    guest_confirmed: 1,
    guardian_name: "Riya (Isha's friend)",
    guardian_contact: "riya@example.com",
    guardian_token: "demo-guardian-token",
    safety_complete: 1,
    checkin: "safe",
    host_meet_again: 1,
    guest_meet_again: 1,
    created_at: nowMinus(5),
  },
];

const reports = [
  {
    id: "rep_1",
    reporter_id: "u_meera",
    reported_user_id: "u_arjun",
    plan_id: "p_arjun_walk",
    reason: "Asked to move off the app too quickly",
    details:
      "He asked for my phone number in the first two messages and kept pushing after I said I wanted to chat here first.",
    status: "open",
    created_at: nowMinus(1),
  },
  {
    id: "rep_2",
    reporter_id: "u_riya",
    reported_user_id: "u_naina",
    plan_id: "p_naina_market",
    reason: "Pushy about location",
    details: "Asked repeatedly for my home area before we had even matched. Resolved after a conversation with both people.",
    status: "resolved",
    created_at: nowMinus(4),
  },
];

const gameAnswers: Array<{ userId: string; answers: Record<string, string> }> = [
  {
    userId: "u_aarav",
    answers: {
      sunday: "bookstore",
      movie: "comedy",
      games: "catan",
      first_date: "cafe",
      food: "coffee",
      texting: "memes",
      planning: "balanced",
      crowd: "quiet",
      energy: "playful",
      greenflag: "playlist",
    },
  },
  {
    userId: "u_meera",
    answers: {
      sunday: "bookstore",
      movie: "romcom",
      games: "catan",
      first_date: "cafe",
      food: "coffee",
      texting: "voice",
      planning: "balanced",
      crowd: "quiet",
      energy: "deep",
      greenflag: "pets",
    },
  },
  {
    userId: "u_ananya",
    answers: {
      sunday: "bookstore",
      movie: "romcom",
      games: "none",
      first_date: "cafe",
      food: "coffee",
      texting: "slow",
      planning: "itinerary",
      crowd: "quiet",
      energy: "deep",
      greenflag: "punctuality",
    },
  },
  {
    userId: "u_kabir",
    answers: {
      sunday: "trek",
      movie: "comedy",
      games: "fifa",
      first_date: "music",
      food: "street",
      texting: "memes",
      planning: "spontaneous",
      crowd: "comedy",
      energy: "playful",
      greenflag: "sarcasm",
    },
  },
  {
    userId: "u_riya",
    answers: {
      sunday: "cooking",
      movie: "romcom",
      games: "catan",
      first_date: "cafe",
      food: "street",
      texting: "voice",
      planning: "balanced",
      crowd: "party",
      energy: "adventurous",
      greenflag: "pets",
    },
  },
  {
    userId: "u_arjun",
    answers: {
      sunday: "trek",
      movie: "scifi",
      games: "chess",
      first_date: "walk",
      food: "home",
      texting: "calls",
      planning: "itinerary",
      crowd: "walk",
      energy: "cosy",
      greenflag: "punctuality",
    },
  },
  {
    userId: "u_naina",
    answers: {
      sunday: "bookstore",
      movie: "comedy",
      games: "none",
      first_date: "cafe",
      food: "coffee",
      texting: "memes",
      planning: "balanced",
      crowd: "quiet",
      energy: "cosy",
      greenflag: "pets",
    },
  },
  {
    userId: "u_dev",
    answers: {
      sunday: "games",
      movie: "scifi",
      games: "catan",
      first_date: "arcade",
      food: "street",
      texting: "memes",
      planning: "spontaneous",
      crowd: "party",
      energy: "playful",
      greenflag: "sarcasm",
    },
  },
  {
    userId: "u_isha",
    answers: {
      sunday: "trek",
      movie: "scifi",
      games: "chess",
      first_date: "walk",
      food: "coffee",
      texting: "slow",
      planning: "balanced",
      crowd: "walk",
      energy: "deep",
      greenflag: "playlist",
    },
  },
];

export async function seedDatabase(client: Client) {
  const existing = await client.execute("SELECT COUNT(*) AS count FROM users");
  const count = Number(existing.rows[0]?.count ?? 0);
  if (count > 0) return;

  // A tiny database-level lock makes concurrent cold starts safe.
  const lock = await client.execute(
    "INSERT OR IGNORE INTO app_meta (key, value) VALUES ('seed', 'in_progress')",
  );
  if (Number(lock.rowsAffected) === 0) return;

  const passwordHash = hashSync(DEMO_PASSWORD, 10);
  const safetyPrefs = JSON.stringify({ verified_only: true, video_call: false, group_only: false });
  const statements: InStatement[] = [];

  const push = (sql: string, args: Array<string | number | null>) => statements.push({ sql, args });

  for (const user of users) {
    push(
      `INSERT INTO users (
        id, email, password_hash, name, age, gender, interested_in, city, area,
        bio, prompts, intent, photo, verified, verification_status, role, premium,
        safety_prefs, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        user.id,
        user.email,
        passwordHash,
        user.name,
        user.age,
        user.gender,
        user.interested_in,
        user.city,
        user.area,
        user.bio,
        JSON.stringify(user.prompts),
        user.intent,
        user.photo,
        user.verified,
        user.verification_status,
        user.role,
        user.premium,
        safetyPrefs,
        nowMinus(30),
      ],
    );
  }

  // The demo cohort carries the eLitmus pH badge. This is seeded data, not a
  // real verification call; the UI labels it as a demo signal.
  push("UPDATE users SET ph_verified = 1 WHERE role = 'user' AND email LIKE '%@demo.com'", []);

  for (const entry of gameAnswers) {
    for (const [questionId, answer] of Object.entries(entry.answers)) {
      push(
        `INSERT INTO game_answers (user_id, question_id, answer, updated_at)
         VALUES (?, ?, ?, ?)`,
        [entry.userId, questionId, answer, nowMinus(2)],
      );
    }
  }

  for (const session of gameSessions) {
    push(
      "INSERT INTO game_sessions (id, host_id, guest_id, status, created_at) VALUES (?, ?, ?, ?, ?)",
      [session.id, session.host_id, session.guest_id, session.status, session.created_at],
    );
  }

  for (const plan of plans) {
    push(
      `INSERT INTO plans (
        id, host_id, title, description, category, venue, area, city,
        starts_at, budget, group_size, is_public, status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        plan.id,
        plan.host_id,
        plan.title,
        plan.description,
        plan.category,
        plan.venue,
        plan.area,
        "Bengaluru",
        plan.starts_at,
        plan.budget,
        2,
        1,
        plan.status,
        nowMinus(6),
      ],
    );
  }

  for (const request of requests) {
    push(
      "INSERT INTO requests (id, plan_id, requester_id, note, status, created_at) VALUES (?, ?, ?, ?, ?, ?)",
      [request.id, request.plan_id, request.requester_id, request.note, request.status, request.created_at],
    );
  }

  for (const conversation of conversations) {
    push(
      "INSERT INTO conversations (id, plan_id, host_id, guest_id, created_at) VALUES (?, ?, ?, ?, ?)",
      [conversation.id, conversation.plan_id, conversation.host_id, conversation.guest_id, conversation.created_at],
    );
  }

  for (const message of messages) {
    push(
      "INSERT INTO messages (id, conversation_id, sender_id, body, created_at) VALUES (?, ?, ?, ?, ?)",
      [message.id, message.conversation_id, message.sender_id, message.body, message.created_at],
    );
  }

  for (const date of dates) {
    push(
      `INSERT INTO dates (
        id, conversation_id, plan_id, host_id, guest_id, venue, starts_at,
        host_confirmed, guest_confirmed, guardian_name, guardian_contact,
        guardian_token, safety_complete, checkin, host_meet_again,
        guest_meet_again, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        date.id,
        date.conversation_id,
        date.plan_id,
        date.host_id,
        date.guest_id,
        date.venue,
        date.starts_at,
        date.host_confirmed,
        date.guest_confirmed,
        date.guardian_name,
        date.guardian_contact,
        date.guardian_token,
        date.safety_complete,
        date.checkin,
        date.host_meet_again,
        date.guest_meet_again,
        date.created_at,
      ],
    );
  }

  for (const report of reports) {
    push(
      "INSERT INTO reports (id, reporter_id, reported_user_id, plan_id, reason, details, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      [
        report.id,
        report.reporter_id,
        report.reported_user_id,
        report.plan_id,
        report.reason,
        report.details,
        report.status,
        report.created_at,
      ],
    );
  }

  try {
    await client.batch(statements, "write");
    await client.execute("UPDATE app_meta SET value = 'done' WHERE key = 'seed'");
  } catch (error) {
    await client.execute("DELETE FROM app_meta WHERE key = 'seed'");
    throw error;
  }
}
