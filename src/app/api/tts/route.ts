import { readFile } from "node:fs/promises";
import path from "node:path";
import { getSpeakableLine } from "@/lib/content";
import { checkRateLimit, clientKey } from "@/lib/rate-limit";
import { SarvamApiError } from "@/lib/sarvam/client";
import { synthesizeSpeech } from "@/lib/sarvam/tts";
import { getLearningLanguage } from "@/lib/languages";
import { translateLongText } from "@/lib/sarvam/translate";

export const runtime = "nodejs";

function audioResponse(audio: Buffer) {
  return new Response(new Uint8Array(audio), {
    headers: {
      "Content-Type": "audio/mpeg",
      "Content-Length": String(audio.byteLength),
      "Cache-Control": "private, max-age=86400",
    },
  });
}

async function readCachedAudio(fileName: string): Promise<Buffer | null> {
  if (!/^[a-z0-9-]+$/.test(fileName)) return null;
  const filePath = path.join(process.cwd(), "public", "audio", `${fileName}.mp3`);
  try {
    return await readFile(filePath);
  } catch {
    return null;
  }
}

function voiceError(error: SarvamApiError): string {
  if (error.status === 504) return "Dadi took too long to speak. Please try again.";
  if (error.status === 503) return "Dadi is busy right now. Please try again.";
  return "Dadi's voice is resting. Please try again.";
}

export async function POST(request: Request) {
  const rate = checkRateLimit(clientKey(request, "tts"), 40, 60_000);
  if (!rate.allowed) {
    return Response.json(
      { error: "Dadi needs a quick breather. Try again in a moment." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
    );
  }

  let requestBody: unknown;
  try {
    requestBody = await request.json();
  } catch {
    return Response.json({ error: "Choose a lesson line to play." }, { status: 400 });
  }

  if (
    typeof requestBody !== "object" ||
    requestBody === null ||
    !("contentId" in requestBody) ||
    typeof requestBody.contentId !== "string"
  ) {
    return Response.json({ error: "Choose a lesson line to play." }, { status: 400 });
  }

  const language = getLearningLanguage("learningLanguage" in requestBody ? requestBody.learningLanguage : "gu-IN");
  if (!language) {
    return Response.json({ error: "Choose a supported learning language." }, { status: 400 });
  }
  const line = getSpeakableLine(requestBody.contentId);
  if (!line) {
    return Response.json({ error: "That lesson line is not ready yet." }, { status: 404 });
  }

  const cached = language.code === "gu-IN" ? await readCachedAudio(line.fileName) : null;
  if (cached) return audioResponse(cached);

  try {
    const spokenText = language.code === "gu-IN"
      ? line.text
      : await translateLongText(line.text, "gu-IN", language.code);
    const audio = await synthesizeSpeech(spokenText, language.code);
    return audioResponse(audio);
  } catch (error) {
    if (error instanceof SarvamApiError) {
      return Response.json({ error: voiceError(error) }, { status: error.status });
    }
    return Response.json({ error: "Dadi's voice is resting. Please try again." }, { status: 502 });
  }
}
