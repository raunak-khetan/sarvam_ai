import { checkRateLimit, clientKey } from "@/lib/rate-limit";
import { SarvamApiError } from "@/lib/sarvam/client";
import { transcribeSpeech } from "@/lib/sarvam/stt";
import { getLearningLanguage } from "@/lib/languages";

export const runtime = "nodejs";

const MAX_AUDIO_BYTES = 2 * 1024 * 1024;

function speechError(error: SarvamApiError): string {
  if (error.status === 504) return "Dadi took too long to listen. Please try again.";
  if (error.status === 503) return "Dadi is busy right now. Please try again.";
  return "Dadi could not hear that try. Please speak again.";
}

function plainAudioType(type: string): string | null {
  const normalized = type.split(";")[0]?.trim().toLowerCase() || "audio/webm";
  if (normalized === "video/webm" || normalized === "application/octet-stream") return "audio/webm";
  if (
    normalized === "audio/webm" ||
    normalized === "audio/mp4" ||
    normalized === "audio/mpeg" ||
    normalized === "audio/wav" ||
    normalized === "audio/ogg" ||
    normalized === "audio/x-m4a"
  ) {
    return normalized === "audio/x-m4a" ? "audio/mp4" : normalized;
  }
  return null;
}

function fileExtension(mimeType: string): string {
  if (mimeType.includes("mp4")) return "mp4";
  if (mimeType.includes("wav")) return "wav";
  if (mimeType.includes("ogg")) return "ogg";
  if (mimeType.includes("mpeg")) return "mp3";
  return "webm";
}

export async function POST(request: Request) {
  const rate = checkRateLimit(clientKey(request, "stt"), 30, 60_000);
  if (!rate.allowed) {
    return Response.json(
      { error: "Dadi needs a quick breather. Try again in a moment." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
    );
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return Response.json({ error: "Send a short recording to try again." }, { status: 400 });
  }

  const audio = form.get("audio");
  if (!(audio instanceof File)) {
    return Response.json({ error: "Send a short recording to try again." }, { status: 400 });
  }

  if (audio.size === 0) {
    return Response.json({ error: "That recording was empty. Try speaking again." }, { status: 400 });
  }

  if (audio.size > MAX_AUDIO_BYTES) {
    return Response.json({ error: "That recording is too long. Try a shorter retelling." }, { status: 413 });
  }

  const language = getLearningLanguage(form.get("learningLanguage") ?? "gu-IN");
  if (!language) return Response.json({ error: "Choose a supported learning language." }, { status: 400 });

  const mimeType = plainAudioType(audio.type);
  if (!mimeType) {
    return Response.json({ error: "That recording could not be played. Please try again." }, { status: 415 });
  }

  try {
    const bytes = Buffer.from(await audio.arrayBuffer());
    const transcript = await transcribeSpeech(bytes, mimeType, `speech.${fileExtension(mimeType)}`, language.code);
    return Response.json({ transcript });
  } catch (error) {
    if (error instanceof SarvamApiError) {
      return Response.json({ error: speechError(error) }, { status: error.status });
    }
    return Response.json({ error: "Dadi could not hear that try. Please speak again." }, { status: 502 });
  }
}
