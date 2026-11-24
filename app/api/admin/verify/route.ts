import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";

const schema = z.object({
  userId: z.string().min(1),
  status: z.enum(["verified", "unverified", "pending"]),
});

export async function POST(request: Request) {
  await requireAdmin();
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid verification update." }, { status: 400 });

  const verified = parsed.data.status === "verified" ? 1 : 0;
  getDb()
    .prepare("UPDATE users SET verified = ?, verification_status = ? WHERE id = ?")
    .run(verified, parsed.data.status, parsed.data.userId);

  return NextResponse.json({ ok: true });
}
