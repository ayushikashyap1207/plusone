import { getGuardianDate } from "./queries";

function appUrl() {
  if (process.env.NEXT_PUBLIC_APP_URL) return process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

export async function sendGuardianEmail({
  to,
  guardianName,
  dateId,
  token,
  checkin,
}: {
  to: string;
  guardianName: string;
  dateId: string;
  token: string;
  checkin?: "arrived" | "safe";
}) {
  const date = await getGuardianDate(token);
  const link = `${appUrl()}/guardian/${token}`;
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    console.info(`[PlusOne] Guardian email not sent (RESEND_API_KEY missing). Link: ${link}`);
    return { sent: false, link };
  }

  const subject = checkin
    ? `PlusOne check-in: ${date?.guest_name ?? "Your person"} is ${checkin}`
    : `PlusOne safety plan: ${date?.plan_title ?? "A first date"}`;

  const checkinLine =
    checkin === "safe"
      ? `<p style="margin:0 0 16px;color:#4b6b54;font-weight:700">They have checked in and marked themselves safe.</p>`
      : checkin === "arrived"
        ? `<p style="margin:0 0 16px;color:#4b6b54;font-weight:700">They have checked in at the venue.</p>`
        : "";

  const html = `
    <div style="font-family:Georgia,serif;background:#fbf7f0;padding:32px;color:#101820">
      <div style="max-width:560px;margin:0 auto;background:#fffdf9;border:1px solid #e7dccd;border-radius:20px;padding:28px">
        <p style="font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#687d88;margin:0 0 12px">PlusOne · Safety plan</p>
        <h1 style="font-size:30px;line-height:1.1;margin:0 0 16px;font-weight:500">${escapeHtml(date?.plan_title ?? "A first date")}</h1>
        <p style="font-size:14px;line-height:1.6;color:#4a5f6b">Hi ${escapeHtml(guardianName)}, someone shared a date plan with you so you know where they are and when to expect a check-in.</p>
        ${checkinLine}
        <div style="background:#f4ecdf;border-radius:14px;padding:16px;margin:20px 0;font-size:14px;line-height:1.7">
          <strong>When:</strong> ${date ? escapeHtml(formatDateTime(date.starts_at)) : "See the plan"}<br />
          <strong>Where:</strong> ${escapeHtml(date?.venue ?? "See the plan")}<br />
          <strong>With:</strong> ${escapeHtml(date?.host_name ?? "Host")} and ${escapeHtml(date?.guest_name ?? "Guest")}
        </div>
        <a href="${link}" style="display:inline-block;background:#101820;color:#fffdf9;text-decoration:none;border-radius:999px;padding:12px 20px;font-family:Helvetica,Arial,sans-serif;font-size:13px;font-weight:700">Open the safety plan</a>
        <p style="font-size:11px;line-height:1.6;color:#687d88;margin:22px 0 0">This is a demo notification. It does not contact emergency services. If someone is in immediate danger, call local emergency services.</p>
      </div>
    </div>
  `;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || "PlusOne <onboarding@resend.dev>",
        to: [to],
        subject,
        html,
      }),
    });

    if (!response.ok) {
      console.error("[PlusOne] Resend email failed", response.status, await response.text());
      return { sent: false, link };
    }

    return { sent: true, link };
  } catch (error) {
    console.error("[PlusOne] Resend email error", error);
    return { sent: false, link };
  }
}
