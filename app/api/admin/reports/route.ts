import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminUser } from "@/lib/auth";
import { dbRun } from "@/lib/db";

const schema = z.object({
  reportId: z.string().min(1),
  status: z.enum(["open", "resolved"]),
});

export async function POST(request: Request) {
  const admin = await getAdminUser();
  if (!admin) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid report update." }, { status: 400 });

  await dbRun("UPDATE reports SET status = ? WHERE id = ?", [parsed.data.status, parsed.data.reportId]);
  return NextResponse.json({ ok: true });
}
