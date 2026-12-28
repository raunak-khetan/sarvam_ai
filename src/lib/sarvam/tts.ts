import "next/dist/compiled/server-only";
import { sarvamFetch, SarvamApiError } from "@/lib/sarvam/client";
import { getTtsSpeaker, type LearningLanguage } from "@/lib/languages";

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

export async function synthesizeSpeech(text: string, languageCode: LearningLanguage): Promise<Buffer> {
  const spoken = text.trim();
  if (!spoken || spoken.length > 2500) {
    throw new SarvamApiError("That lesson line cannot be spoken.", 400);
  }

  const model = process.env.SARVAM_TTS_MODEL?.trim() || "bulbul:v3";
  const languageSpeakerKey = `SARVAM_TTS_SPEAKER_${languageCode.replace("-", "_")}`;
  const configuredSpeaker = process.env[languageSpeakerKey]?.trim() ||
    (languageCode === "gu-IN" ? process.env.SARVAM_TTS_SPEAKER?.trim() : undefined);
  const speaker = getTtsSpeaker(languageCode, model, configuredSpeaker);
  const response = await sarvamFetch("/text-to-speech", {
    method: "POST",
    body: JSON.stringify({
      text: spoken,
      language_code: languageCode,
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

export function synthesizeGujarati(text: string): Promise<Buffer> {
  return synthesizeSpeech(text, "gu-IN");
}
