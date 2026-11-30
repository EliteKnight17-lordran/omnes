import { aiPrompt, parseAiDraft, type Audience, type ValidationResult } from "../../engine";

/**
 * Optional AI helper for teachers. The teacher's own API key stays on their device and is sent only
 * to Anthropic. Children never talk to the AI: it only drafts a week that the teacher must review.
 */
export const AI_MODEL = "claude-sonnet-5-5";

export async function draftWithAi(apiKey: string, topic: string, passage: string, audience: Audience): Promise<ValidationResult> {
  const { system, user } = aiPrompt(topic, passage, audience);
  let res: Response;
  try {
    res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        "anthropic-dangerous-direct-browser-access": "true",
      },
      body: JSON.stringify({ model: AI_MODEL, max_tokens: 12000, system, messages: [{ role: "user", content: user }] }),
    });
  } catch {
    return { ok: false, errors: ["AI helper: no internet connection"] };
  }
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    return { ok: false, errors: [`AI helper: request failed (${res.status}) ${detail.slice(0, 200)}`] };
  }
  const body = (await res.json()) as { content?: { type: string; text?: string }[] };
  const text = (body.content ?? []).filter((c) => c.type === "text").map((c) => c.text ?? "").join("");
  return parseAiDraft(text, topic, audience);
}
