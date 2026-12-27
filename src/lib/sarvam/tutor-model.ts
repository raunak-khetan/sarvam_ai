import "next/dist/compiled/server-only";
import { sarvamFetch } from "@/lib/sarvam/client";

export type TutorModelInput = {
  systemPrompt: string;
  userPrompt: string;
};

const TUTOR_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["gujarati", "support"],
  properties: {
    gujarati: { type: "string" },
    support: { type: "string" },
  },
};

function readChoiceContent(value: unknown): string | null {
  if (typeof value !== "object" || value === null || !("choices" in value)) {
    return null;
  }
  const choices = value.choices;
  if (!Array.isArray(choices) || choices.length === 0) return null;
  const first: unknown = choices[0];
  if (typeof first !== "object" || first === null || !("message" in first)) {
    return null;
  }
  const message = first.message;
  if (typeof message !== "object" || message === null || !("content" in message)) {
    return null;
  }
  return typeof message.content === "string" && message.content.trim()
    ? message.content.trim()
    : null;
}

export async function askSarvamTutor(input: TutorModelInput): Promise<unknown> {
  const model = process.env.SARVAM_TUTOR_MODEL?.trim() || "sarvam-105b-conversations";

  const response = await sarvamFetch("/v2/chat/completions", {
    method: "POST",
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: input.systemPrompt },
        { role: "user", content: input.userPrompt },
      ],
      max_tokens: 300,
      temperature: 0.4,
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "tutor_line",
          strict: true,
          schema: TUTOR_SCHEMA,
        },
      },
    }),
  });

  const payload: unknown = await response.json();
  const content = readChoiceContent(payload);
  if (!content) {
    throw new Error("Empty tutor content");
  }

  return JSON.parse(content);
}
