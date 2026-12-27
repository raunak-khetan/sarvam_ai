import { sarvamFetch, SarvamApiError } from "@/lib/sarvam/client";

function getReply(value: unknown): string | null {
  if (typeof value !== "object" || value === null || !("choices" in value)) {
    return null;
  }

  const choices = value.choices;
  if (!Array.isArray(choices) || choices.length === 0) {
    return null;
  }

  const firstChoice: unknown = choices[0];
  if (typeof firstChoice !== "object" || firstChoice === null || !("message" in firstChoice)) {
    return null;
  }

  const message: unknown = firstChoice.message;
  if (typeof message !== "object" || message === null || !("content" in message)) {
    return null;
  }

  const content = message.content;
  return typeof content === "string" && content.trim() ? content : null;
}

export async function generateChatReply(prompt: string) {
  const model = process.env.SARVAM_TUTOR_MODEL?.trim() || "sarvam-105b-conversations";
  const response = await sarvamFetch("/v2/chat/completions", {
    method: "POST",
    body: JSON.stringify({
      model,
      messages: [{ role: "user", content: prompt }],
      max_tokens: 128,
      temperature: 0.3,
    }),
  });

  let responseBody: unknown;
  try {
    responseBody = await response.json();
  } catch {
    throw new SarvamApiError("Sarvam returned an invalid response. Please try again.", 502);
  }

  const reply = getReply(responseBody);
  if (!reply) {
    throw new SarvamApiError("Sarvam returned an empty or unexpected response. Please try again.", 502);
  }

  return {
    model,
    reply,
  };
}
