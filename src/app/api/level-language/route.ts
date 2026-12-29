import { getLevelByNumber } from "@/lib/content";
import { getLearningLanguage } from "@/lib/languages";
import { checkRateLimit, clientKey } from "@/lib/rate-limit";
import { SarvamApiError } from "@/lib/sarvam/client";
import { translateLongText } from "@/lib/sarvam/translate";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const rate = checkRateLimit(clientKey(request, "level-language"), 30, 60_000);
  if (!rate.allowed) return Response.json({ error: "Please try opening this level again." }, { status: 429 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Choose a level to open." }, { status: 400 });
  }
  if (!body || typeof body !== "object") return Response.json({ error: "Choose a level to open." }, { status: 400 });
  const payload = body as { levelNumber?: unknown; learningLanguage?: unknown };
  if (typeof payload.levelNumber !== "number" || !Number.isInteger(payload.levelNumber)) {
    return Response.json({ error: "Choose a level to open." }, { status: 400 });
  }
  const item = getLevelByNumber(payload.levelNumber);
  const language = getLearningLanguage(payload.learningLanguage);
  if (!item) return Response.json({ error: "Level not found." }, { status: 404 });
  if (!language) return Response.json({ error: "Choose a supported learning language." }, { status: 400 });
  if (language.code === "gu-IN") {
    return Response.json({ phrase: item.gujarati, acceptedAnswers: item.acceptedAnswers, translated: false });
  }

  try {
    const sourceAnswers = item.acceptedAnswers.filter((answer) => /\p{Script=Gujarati}/u.test(answer));
    const [phrase, acceptedAnswers] = await Promise.all([
      translateLongText(item.gujarati, "gu-IN", language.code),
      Promise.all((sourceAnswers.length ? sourceAnswers : item.acceptedAnswers).map((answer) => translateLongText(answer, "gu-IN", language.code))),
    ]);
    return Response.json({ phrase, acceptedAnswers, translated: true });
  } catch (error) {
    const status = error instanceof SarvamApiError ? error.status : 502;
    const message = error instanceof SarvamApiError
      ? error.message
      : language.code === "pa-IN"
        ? "Punjabi lesson text could not be prepared in Gurmukhi script. Please try again."
        : "We could not prepare this level in your selected language yet. Please try again.";
    return Response.json({ error: message }, { status });
  }
}
