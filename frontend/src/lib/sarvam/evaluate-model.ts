import "next/dist/compiled/server-only";
import { sarvamFetch } from "@/lib/sarvam/client";

export type ModelEvalInput = {
  systemPrompt: string;
  userPrompt: string;
};

const EVALUATION_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["result", "feedbackGujarati", "feedbackSupport", "hint"],
  properties: {
    result: { type: "string", enum: ["pass", "retry", "needs_help"] },
    feedbackGujarati: { type: "string" },
    feedbackSupport: { type: "string" },
    hint: { type: "string" },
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

export async function askSarvamEvaluator(input: ModelEvalInput): Promise<unknown> {
  const model = process.env.SARVAM_CHAT_MODEL?.trim() || "sarvam-105b";

  const response = await sarvamFetch("/v2/chat/completions", {
    method: "POST",
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: input.systemPrompt },
        { role: "user", content: input.userPrompt },
      ],
      reasoning_effort: "low",
      max_tokens: 1500,
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "evaluation",
          strict: true,
          schema: EVALUATION_SCHEMA,
        },
      },
    }),
  });

  const payload: unknown = await response.json();
  const content = readChoiceContent(payload);
  if (!content) {
    throw new Error("Empty evaluator content");
  }

  return JSON.parse(content);
}
