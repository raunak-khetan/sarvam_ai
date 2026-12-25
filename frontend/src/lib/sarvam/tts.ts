import "next/dist/compiled/server-only";
import { sarvamFetch, SarvamApiError } from "@/lib/sarvam/client";

function readAudioBase64(value: unknown): string | null {
  if (typeof value !== "object" || value === null || !("audios" in value)) {
    return null;
  }

  const audios = value.audios;
  if (!Array.isArray(audios) || typeof audios[0] !== "string" || !audios[0].trim()) {
    return null;
  }

  return audios[0];
}

export async function synthesizeGujarati(text: string): Promise<Buffer> {
  const spoken = text.trim();
  if (!spoken || spoken.length > 2500) {
    throw new SarvamApiError("That lesson line cannot be spoken.", 400);
  }

  const model = process.env.SARVAM_TTS_MODEL?.trim() || "bulbul:v3";
  const speaker = process.env.SARVAM_TTS_SPEAKER?.trim() || "roopa";
  const response = await sarvamFetch("/text-to-speech", {
    method: "POST",
    body: JSON.stringify({
      text: spoken,
      language_code: "gu-IN",
      model,
      speaker,
      pace: 0.9,
      output_audio_codec: "mp3",
    }),
  });

  let responseBody: unknown;
  try {
    responseBody = await response.json();
  } catch {
    throw new SarvamApiError("Dadi's voice came back in a form we could not play.", 502);
  }

  const rawAudio = readAudioBase64(responseBody);
  if (!rawAudio) {
    throw new SarvamApiError("Dadi's voice did not come back. Please try again.", 502);
  }

  const base64 = (rawAudio.includes(",") ? rawAudio.slice(rawAudio.indexOf(",") + 1) : rawAudio).replace(/\s/g, "");
  const audio = Buffer.from(base64, "base64");
  if (audio.length < 32) {
    throw new SarvamApiError("Dadi's voice did not come back. Please try again.", 502);
  }

  return audio;
}
