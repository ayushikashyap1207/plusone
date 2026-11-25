import { NextResponse } from "next/server";
import { z } from "zod";
import { compare } from "bcryptjs";
import { dbGet } from "@/lib/db";
import { setSession } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import type { User } from "@/lib/types";

const schema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid email and password." }, { status: 400 });
  }

  const limit = await checkRateLimit(request, "login", 10, 60, parsed.data.email);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many login attempts. Try again in a minute." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
    );
  }

  const user = await dbGet<User>("SELECT * FROM users WHERE email = ?", [parsed.data.email]);

  if (!user || !(await compare(parsed.data.password, user.password_hash))) {
    return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
  }

  if (user.suspended) {
    return NextResponse.json({ error: "This account has been suspended. Contact the trust desk." }, { status: 403 });
  }

  await setSession(user.id);
  return NextResponse.json({ ok: true });
}
