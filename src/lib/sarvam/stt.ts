import "next/dist/compiled/server-only";
import { sarvamFetch, SarvamApiError } from "@/lib/sarvam/client";
import type { LearningLanguage } from "@/lib/languages";

function readTranscript(value: unknown): string | null {
  if (typeof value !== "object" || value === null || !("transcript" in value)) {
    return null;
  }

  return typeof value.transcript === "string" ? value.transcript.trim() : null;
}

export async function transcribeSpeech(
  audio: Buffer,
  mimeType: string,
  fileName: string,
  languageCode: LearningLanguage,
): Promise<string> {
  const model = process.env.SARVAM_STT_MODEL?.trim() || "saaras:v4";

  const response = await sarvamFetch("/speech-to-text", () => {
    const form = new FormData();
    form.append("model", model);
    form.append("mode", "transcribe");
    form.append("language_code", languageCode);
    form.append("file", new Blob([new Uint8Array(audio)], { type: mimeType }), fileName);
    return { method: "POST", body: form };
  });

  let responseBody: unknown;
  try {
    responseBody = await response.json();
  } catch {
    throw new SarvamApiError("Dadi could not read that recording. Please try again.", 502);
  }

  const transcript = readTranscript(responseBody);
  if (transcript === null) {
    throw new SarvamApiError("Dadi could not read that recording. Please try again.", 502);
  }

  return transcript;
}

export function transcribeGujarati(audio: Buffer, mimeType: string, fileName: string): Promise<string> {
  return transcribeSpeech(audio, mimeType, fileName, "gu-IN");
}
