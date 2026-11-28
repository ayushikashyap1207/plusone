import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { callAiService } from "@/lib/ai/service";
import { dbGet } from "@/lib/db";

export const maxDuration = 30;

const schema = z.object({
  message: z.string().trim().min(1).max(2000),
});

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please log in first." }, { status: 401 });

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Message is required." }, { status: 400 });

  const reportCount = await dbGet<{ n: number }>(
    "SELECT COUNT(*) AS n FROM reports WHERE reported_user_id = ? AND status = 'open'",
    [user.id],
  );
  const accountAgeDays = Math.floor((Date.now() - new Date(user.created_at).getTime()) / 86400000);

  const result = await callAiService<Record<string, unknown>>("/safety/classify", {
    message: parsed.data.message,
    context: {
      account_age_days: accountAgeDays,
      report_count: Number(reportCount?.n || 0),
      verified: Boolean(user.verified),
    },
  });

  if (!result) return NextResponse.json({ available: false, fallback: true });
  return NextResponse.json({ available: true, fallback: false, ...result });
}
