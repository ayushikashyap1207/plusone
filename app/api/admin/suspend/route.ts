import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

const schema = z.object({ userId: z.string().min(1), suspended: z.boolean() });

export async function POST(request: Request) {
  const admin = await getAdminUser();
  if (!admin) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid user." }, { status: 400 });
  if (parsed.data.userId === admin.id) return NextResponse.json({ error: "You cannot suspend yourself." }, { status: 400 });

  const db = getDb();
  if (parsed.data.suspended) {
    db.prepare(
      "UPDATE users SET suspended = 1, verified = 0, verification_status = 'unverified' WHERE id = ?",
    ).run(parsed.data.userId);
  } else {
    db.prepare("UPDATE users SET suspended = 0 WHERE id = ?").run(parsed.data.userId);
  }

  return NextResponse.json({ ok: true });
}
