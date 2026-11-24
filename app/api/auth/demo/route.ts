import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { setSession } from "@/lib/auth";
import { demoAccounts, isDemoMode } from "@/lib/demo";
import type { User } from "@/lib/types";

const schema = z.object({ email: z.string().trim().toLowerCase().email() });

export async function POST(request: Request) {
  if (!isDemoMode()) {
    return NextResponse.json({ error: "Demo mode is disabled." }, { status: 403 });
  }

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success || !demoAccounts().some((account) => account.email === parsed.data.email)) {
    return NextResponse.json({ error: "Unknown demo account." }, { status: 400 });
  }

  const user = getDb()
    .prepare("SELECT * FROM users WHERE email = ?")
    .get(parsed.data.email) as User | undefined;

  if (!user) return NextResponse.json({ error: "Demo account not found." }, { status: 404 });
  if (user.suspended) return NextResponse.json({ error: "This demo account is suspended." }, { status: 403 });

  await setSession(user.id);
  return NextResponse.json({ ok: true });
}
