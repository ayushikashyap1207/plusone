import { dbGet, dbRun } from "./db";

type RateLimitRow = {
  count: number;
  window_start: number;
};

function clientKey(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") || "local";
}

export async function checkRateLimit(
  request: Request,
  bucket: string,
  limit: number,
  windowSeconds: number,
  subject = "anonymous",
): Promise<{ ok: true; remaining: number } | { ok: false; retryAfter: number }> {
  const key = `${bucket}:${clientKey(request)}:${subject}`;
  const now = Date.now();
  const windowMs = windowSeconds * 1000;
  const row = await dbGet<RateLimitRow>(
    "SELECT count, window_start FROM rate_limits WHERE key = ?",
    [key],
  );

  if (!row || now - Number(row.window_start) > windowMs) {
    await dbRun(
      "INSERT INTO rate_limits (key, count, window_start) VALUES (?, 1, ?) ON CONFLICT(key) DO UPDATE SET count = 1, window_start = excluded.window_start",
      [key, now],
    );
    return { ok: true, remaining: limit - 1 };
  }

  if (Number(row.count) >= limit) {
    return { ok: false, retryAfter: Math.ceil((windowMs - (now - Number(row.window_start))) / 1000) };
  }

  await dbRun("UPDATE rate_limits SET count = count + 1 WHERE key = ?", [key]);
  return { ok: true, remaining: limit - Number(row.count) - 1 };
}
