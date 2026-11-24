import { NextResponse } from "next/server";
import { z } from "zod";
import { compare } from "bcryptjs";
import { getDb } from "@/lib/db";
import { setSession } from "@/lib/auth";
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

  const user = getDb()
    .prepare("SELECT * FROM users WHERE email = ?")
    .get(parsed.data.email) as User | undefined;

  if (!user || !(await compare(parsed.data.password, user.password_hash))) {
    return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
  }

  if (user.suspended) {
    return NextResponse.json({ error: "This account has been suspended. Contact the trust desk." }, { status: 403 });
  }

  await setSession(user.id);
  return NextResponse.json({ ok: true });
}
