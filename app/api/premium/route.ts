import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { dbRun } from "@/lib/db";

export async function POST() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please log in first." }, { status: 401 });

  await dbRun("UPDATE users SET premium = 1 WHERE id = ?", [user.id]);
  return NextResponse.json({ ok: true });
}
