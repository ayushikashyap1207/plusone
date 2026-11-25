import { NextResponse } from "next/server";
import { dbGet } from "@/lib/db";

export async function GET() {
  try {
    await dbGet("SELECT 1 AS ok");
    return NextResponse.json({
      ok: true,
      database: process.env.TURSO_DATABASE_URL ? "turso" : "local-sqlite",
      realtime: Boolean(process.env.PUSHER_KEY),
      email: Boolean(process.env.RESEND_API_KEY),
    });
  } catch (error) {
    console.error("[PlusOne] Health check failed", error);
    return NextResponse.json({ ok: false }, { status: 503 });
  }
}
