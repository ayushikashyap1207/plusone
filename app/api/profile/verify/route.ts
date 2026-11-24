import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function POST() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  if (user.verified) return NextResponse.json({ ok: true, status: "verified" });

  getDb().prepare("UPDATE users SET verification_status = 'pending' WHERE id = ?").run(user.id);
  return NextResponse.json({ ok: true, status: "pending" });
}
