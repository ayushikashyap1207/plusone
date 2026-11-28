import { NextResponse } from "next/server";
import { z } from "zod";
import { resetDemoData } from "@/lib/demo-reset";
import { dbGet } from "@/lib/db";
import { isDemoMode } from "@/lib/demo";
import { setSession } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import type { User } from "@/lib/types";

const schema = z.object({
  loginAs: z.enum(["aarav", "meera", "admin"]).default("aarav"),
});

const emails = {
  aarav: "aarav@demo.com",
  meera: "meera@demo.com",
  admin: "admin@demo.com",
} as const;

export async function POST(request: Request) {
  if (!isDemoMode()) {
    return NextResponse.json({ error: "Demo mode is disabled." }, { status: 403 });
  }

  const limit = await checkRateLimit(request, "demo-reset", 6, 600);
  if (!limit.ok) {
    return NextResponse.json({ error: "The demo was reset recently. Try again in a few minutes." }, { status: 429 });
  }

  const parsed = schema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Invalid demo account." }, { status: 400 });

  try {
    await resetDemoData();
    const user = await dbGet<User>("SELECT * FROM users WHERE email = ?", [emails[parsed.data.loginAs]]);
    if (!user) return NextResponse.json({ error: "Demo seed failed." }, { status: 500 });
    await setSession(user.id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[PlusOne] Demo reset failed", error);
    return NextResponse.json({ error: "Could not reset the demo." }, { status: 500 });
  }
}
