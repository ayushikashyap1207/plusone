import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { dbGet, dbRun } from "@/lib/db";
import { sendGuardianEmail } from "@/lib/email";
import type { DateRecord } from "@/lib/types";

const schema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("confirm") }),
  z.object({ action: z.literal("guardian"), name: z.string().trim().min(2).max(80), contact: z.string().trim().min(5).max(120) }),
  z.object({ action: z.literal("checkin"), status: z.enum(["arrived", "safe"]) }),
  z.object({ action: z.literal("feedback"), meetAgain: z.boolean() }),
]);

type SafetyRow = DateRecord & { host_verified: number; guest_verified: number; is_public: number };

async function recomputeSafety(id: string) {
  const row = await dbGet<SafetyRow>(
    `SELECT d.*, h.verified AS host_verified, g.verified AS guest_verified, p.is_public
     FROM dates d
     JOIN users h ON h.id = d.host_id
     JOIN users g ON g.id = d.guest_id
     JOIN plans p ON p.id = d.plan_id
     WHERE d.id = ?`,
    [id],
  );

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

  await dbRun("UPDATE dates SET safety_complete = ? WHERE id = ?", [complete, id]);
  return { ...row, safety_complete: complete };
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please log in first." }, { status: 401 });

  const { id } = await params;
  const date = await dbGet<DateRecord>(
    "SELECT * FROM dates WHERE id = ? AND (host_id = ? OR guest_id = ?)",
    [id, user.id, user.id],
  );
  if (!date) return NextResponse.json({ error: "Safety plan not found." }, { status: 404 });

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "That action is not valid." }, { status: 400 });
  const isHost = date.host_id === user.id;

  if (parsed.data.action === "confirm") {
    await dbRun(
      isHost
        ? "UPDATE dates SET host_confirmed = 1 WHERE id = ?"
        : "UPDATE dates SET guest_confirmed = 1 WHERE id = ?",
      [id],
    );
  }

  if (parsed.data.action === "guardian") {
    await dbRun("UPDATE dates SET guardian_name = ?, guardian_contact = ? WHERE id = ?", [
      parsed.data.name,
      parsed.data.contact,
      id,
    ]);
    if (parsed.data.contact.includes("@")) {
      await sendGuardianEmail({
        to: parsed.data.contact,
        guardianName: parsed.data.name,
        dateId: id,
        token: date.guardian_token,
      });
    }
  }

  if (parsed.data.action === "checkin") {
    if (!date.safety_complete) {
      return NextResponse.json({ error: "Complete the safety gate before checking in." }, { status: 409 });
    }
    await dbRun("UPDATE dates SET checkin = ? WHERE id = ?", [parsed.data.status, id]);
    if (date.guardian_contact.includes("@")) {
      await sendGuardianEmail({
        to: date.guardian_contact,
        guardianName: date.guardian_name,
        dateId: id,
        token: date.guardian_token,
        checkin: parsed.data.status,
      });
    }
  }

  if (parsed.data.action === "feedback") {
    if (!date.safety_complete) {
      return NextResponse.json({ error: "Complete the safety gate first." }, { status: 409 });
    }
    await dbRun(
      isHost
        ? "UPDATE dates SET host_meet_again = ? WHERE id = ?"
        : "UPDATE dates SET guest_meet_again = ? WHERE id = ?",
      [parsed.data.meetAgain ? 1 : 0, id],
    );
  }

  const updated = await recomputeSafety(id);
  return NextResponse.json({ ok: true, safetyComplete: Boolean(updated?.safety_complete) });
}
