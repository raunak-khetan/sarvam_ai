import { checkRateLimit, clientKey } from "@/lib/rate-limit";
import { getLearningLanguage } from "@/lib/languages";
import { SarvamApiError } from "@/lib/sarvam/client";
import { translateLongText } from "@/lib/sarvam/translate";
import { synthesizeSpeech } from "@/lib/sarvam/tts";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const rate = checkRateLimit(clientKey(request, "phrase-practice-speak"), 8, 60_000);
  if (!rate.allowed) return Response.json({ error: "Let’s take a short pause before making another voice clip." }, { status: 429 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Write a short phrase first." }, { status: 400 });
  }
  if (!body || typeof body !== "object") return Response.json({ error: "Write a short phrase first." }, { status: 400 });
  const payload = body as { text?: unknown; sourceLanguage?: unknown; learningLanguage?: unknown };
  if (typeof payload.text !== "string" || !payload.text.trim() || payload.text.trim().length > 300) {
    return Response.json({ error: "Keep your phrase between 1 and 300 characters." }, { status: 400 });
  }
  const sourceLanguage = getLearningLanguage(payload.sourceLanguage);
  const learningLanguage = getLearningLanguage(payload.learningLanguage);
  if (!sourceLanguage || !["en-IN", "hi-IN"].includes(sourceLanguage.code)) {
    return Response.json({ error: "Choose English or Hindi as the phrase language." }, { status: 400 });
  }
  if (!learningLanguage) return Response.json({ error: "Choose a supported learning language." }, { status: 400 });

  try {
    const translatedText = await translateLongText(payload.text.trim(), sourceLanguage.code, learningLanguage.code);
    const audio = await synthesizeSpeech(translatedText, learningLanguage.code);
    return Response.json({ translatedText, audioBase64: audio.toString("base64") });
  } catch (error) {
    const status = error instanceof SarvamApiError ? error.status : 502;
    return Response.json({ error: "Dadi could not prepare that phrase yet. Please try again." }, { status });
  }
}
