import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { hash } from "bcryptjs";
import { dbGet, dbRun } from "@/lib/db";
import { setSession } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";

const schema = z.object({
  name: z.string().trim().min(2).max(60),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8).max(100),
  age: z.number().int().min(18).max(99),
  gender: z.string().trim().min(1).max(30),
  interested_in: z.string().trim().min(1).max(30),
  city: z.string().trim().min(2).max(60),
  area: z.string().trim().min(2).max(60),
  intent: z.string().trim().min(2).max(80),
  bio: z.string().trim().min(10).max(600),
  age_confirmed: z.literal(true),
});

const photos = ["sunset", "ocean", "meadow", "clay", "night", "rose", "sand", "forest", "sky", "lilac"];
const safetyPrefs = JSON.stringify({ verified_only: false, video_call: false, group_only: false });

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Please complete every field. You must be 18 or older." }, { status: 400 });
  }

  const limit = await checkRateLimit(request, "signup", 5, 600);
  if (!limit.ok) {
    return NextResponse.json({ error: "Too many signup attempts. Try again later." }, { status: 429 });
  }

  const data = parsed.data;
  const existing = await dbGet<{ id: string }>("SELECT id FROM users WHERE email = ?", [data.email]);
  if (existing) {
    return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
  }

  const id = `u_${randomUUID()}`;
  const photo = photos[Math.floor(Math.random() * photos.length)];
  const prompts = JSON.stringify([
    `My current chapter: Finding my rhythm in ${data.area}.`,
    `My ideal Sunday: ${data.bio.slice(0, 110)}`,
    "A first I want to have: Something I will still be talking about next week.",
  ]);

  await dbRun(
    `INSERT INTO users (
      id, email, password_hash, name, age, gender, interested_in, city, area, bio,
      prompts, intent, photo, verified, verification_status, role, premium, safety_prefs, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 'unverified', 'user', 0, ?, ?)`,
    [
      id,
      data.email,
      await hash(data.password, 10),
      data.name,
      data.age,
      data.gender,
      data.interested_in,
      data.city,
      data.area,
      data.bio,
      prompts,
      data.intent,
      photo,
      safetyPrefs,
      new Date().toISOString(),
    ],
  );

  await setSession(id);
  return NextResponse.json({ ok: true });
}
