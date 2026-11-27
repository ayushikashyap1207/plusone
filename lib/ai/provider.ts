import type { AiPlanResponse } from "./types";

export type ChatMessage = {
  role: "system" | "user";
  content: string;
};

export type ModelResult = {
  text: string;
  provider: Exclude<AiPlanResponse["provider"], "curated-fallback">;
};

function config() {
  if (process.env.OPENAI_API_KEY) {
    return {
      url: "https://api.openai.com/v1/chat/completions",
      key: process.env.OPENAI_API_KEY,
      model: process.env.AI_MODEL || "gpt-4o-mini",
      provider: "openai" as const,
      jsonMode: true,
    };
  }
  if (process.env.GROQ_API_KEY) {
    return {
      url: "https://api.groq.com/openai/v1/chat/completions",
      key: process.env.GROQ_API_KEY,
      model: process.env.AI_MODEL || "llama-3.1-8b-instant",
      provider: "groq" as const,
      jsonMode: true,
    };
  }
  return {
    url: "https://text.pollinations.ai/openai",
    key: undefined,
    model: process.env.AI_MODEL || "openai",
    provider: "pollinations" as const,
    jsonMode: false,
  };
}

export function providerName() {
  return config().provider;
}

export async function callModel(messages: ChatMessage[]): Promise<ModelResult> {
  const current = config();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25000);

  try {
    const response = await fetch(current.url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(current.key ? { Authorization: `Bearer ${current.key}` } : {}),
      },
      body: JSON.stringify({
        model: current.model,
        messages,
        temperature: 0.55,
        max_tokens: 1100,
        ...(current.jsonMode ? { response_format: { type: "json_object" } } : {}),
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Model returned ${response.status}`);
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const text = data.choices?.[0]?.message?.content;
    if (!text) throw new Error("Model returned an empty response");

    return { text, provider: current.provider };
  } finally {
    clearTimeout(timeout);
  }
}
