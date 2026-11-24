import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import type { DateRecord } from "@/lib/types";

const schema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("confirm") }),
  z.object({ action: z.literal("guardian"), name: z.string().trim().min(2).max(80), contact: z.string().trim().min(5).max(120) }),
  z.object({ action: z.literal("checkin"), status: z.enum(["arrived", "safe"]) }),
  z.object({ action: z.literal("feedback"), meetAgain: z.boolean() }),
]);

function recomputeSafety(id: string) {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT d.*, h.verified AS host_verified, g.verified AS guest_verified, p.is_public
       FROM dates d
       JOIN users h ON h.id = d.host_id
       JOIN users g ON g.id = d.guest_id
       JOIN plans p ON p.id = d.plan_id
       WHERE d.id = ?`,
    )
    .get(id) as
    | (DateRecord & { host_verified: number; guest_verified: number; is_public: number })
    | undefined;

  if (!row) return null;
  const complete =
    row.host_verified &&
    row.guest_verified &&
    row.is_public &&
    row.venue.trim().length > 0 &&
    row.guardian_name.trim().length > 0 &&
    row.guardian_contact.trim().length > 0 &&
    row.host_confirmed &&
    row.guest_confirmed
      ? 1
      : 0;

  db.prepare("UPDATE dates SET safety_complete = ? WHERE id = ?").run(complete, id);
  return { ...row, safety_complete: complete };
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please log in first." }, { status: 401 });

  const { id } = await params;
  const db = getDb();
  const date = db
    .prepare("SELECT * FROM dates WHERE id = ? AND (host_id = ? OR guest_id = ?)")
    .get(id, user.id, user.id) as DateRecord | undefined;

  if (!date) return NextResponse.json({ error: "Safety plan not found." }, { status: 404 });

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "That action is not valid." }, { status: 400 });
  const isHost = date.host_id === user.id;

  if (parsed.data.action === "confirm") {
    db.prepare(
      isHost
        ? "UPDATE dates SET host_confirmed = 1 WHERE id = ?"
        : "UPDATE dates SET guest_confirmed = 1 WHERE id = ?",
    ).run(id);
  }

  if (parsed.data.action === "guardian") {
    db.prepare("UPDATE dates SET guardian_name = ?, guardian_contact = ? WHERE id = ?").run(
      parsed.data.name,
      parsed.data.contact,
      id,
    );
  }

  if (parsed.data.action === "checkin") {
    if (!date.safety_complete) {
      return NextResponse.json({ error: "Complete the safety gate before checking in." }, { status: 409 });
    }
    db.prepare("UPDATE dates SET checkin = ? WHERE id = ?").run(parsed.data.status, id);
  }

  if (parsed.data.action === "feedback") {
    if (!date.safety_complete) {
      return NextResponse.json({ error: "Complete the safety gate first." }, { status: 409 });
    }
    db.prepare(
      isHost
        ? "UPDATE dates SET host_meet_again = ? WHERE id = ?"
        : "UPDATE dates SET guest_meet_again = ? WHERE id = ?",
    ).run(parsed.data.meetAgain ? 1 : 0, id);
  }

  const updated = recomputeSafety(id);
  return NextResponse.json({ ok: true, safetyComplete: updated?.safety_complete ? true : false });
}
