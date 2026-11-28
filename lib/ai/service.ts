const SERVICE_URL = process.env.AI_SERVICE_URL;
const SERVICE_TOKEN = process.env.AI_SERVICE_TOKEN;

export function aiServiceEnabled() {
  return Boolean(SERVICE_URL);
}

export async function callAiService<T>(path: string, body: unknown): Promise<T | null> {
  if (!SERVICE_URL) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 45000);
  try {
    const response = await fetch(`${SERVICE_URL.replace(/\/$/, "")}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(SERVICE_TOKEN ? { "x-ai-token": SERVICE_TOKEN } : {}),
      },
      body: JSON.stringify(body),
      signal: controller.signal,
      cache: "no-store",
    });
    if (!response.ok) {
      console.error(`[PlusOne] AI service ${path} returned ${response.status}`);
      return null;
    }
    return (await response.json()) as T;
  } catch (error) {
    console.error(`[PlusOne] AI service ${path} unavailable`, error);
    return null;
  } finally {
    clearTimeout(timer);
  }
}
