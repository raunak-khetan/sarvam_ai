import { evaluateChallenge } from "@/lib/evaluate";
import { getLearningLanguage } from "@/lib/languages";
import { checkRateLimit, clientKey } from "@/lib/rate-limit";
import { askSarvamEvaluator } from "@/lib/sarvam/evaluate-model";
import { SarvamApiError } from "@/lib/sarvam/client";
import { translateLongText } from "@/lib/sarvam/translate";
import type { Story, SupportLanguage } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const rate = checkRateLimit(clientKey(request, "phrase-practice-check"), 20, 60_000);
  if (!rate.allowed) return Response.json({ error: "Dadi needs a quick breather. Try again in a moment." }, { status: 429 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Could not check that practice. Please try again." }, { status: 400 });
  }
  if (!body || typeof body !== "object") return Response.json({ error: "Could not check that practice. Please try again." }, { status: 400 });
  const payload = body as { sourceText?: unknown; sourceLanguage?: unknown; learningLanguage?: unknown; transcript?: unknown };
  if (typeof payload.sourceText !== "string" || !payload.sourceText.trim() || payload.sourceText.trim().length > 300) {
    return Response.json({ error: "Write a short phrase before asking Dadi to check it." }, { status: 400 });
  }
  if (typeof payload.transcript !== "string" || payload.transcript.length > 500) {
    return Response.json({ error: "Please record a short spoken try first." }, { status: 400 });
  }
  const sourceLanguage = getLearningLanguage(payload.sourceLanguage);
  const learningLanguage = getLearningLanguage(payload.learningLanguage);
  if (!sourceLanguage || !["en-IN", "hi-IN"].includes(sourceLanguage.code) || !learningLanguage) {
    return Response.json({ error: "Choose supported languages before trying again." }, { status: 400 });
  }
  const supportLanguage: SupportLanguage = sourceLanguage.code === "hi-IN" ? "hi" : "en";

  try {
    const targetPhrase = await translateLongText(payload.sourceText.trim(), sourceLanguage.code, learningLanguage.code);
    const story: Story = {
      id: "personal-phrase-practice",
      order: 1,
      title: { en: "Your phrase", hi: "तुम्हारा वाक्य" },
      description: { en: "A phrase you chose to practise.", hi: "तुम्हारा चुना हुआ वाक्य।" },
      intro: { gujarati: "", support: { en: "", hi: "" } },
      phrases: [{
        id: "your-phrase",
        gujarati: targetPhrase,
        transliteration: "",
        meaning: { en: payload.sourceText.trim(), hi: payload.sourceText.trim() },
        usage: targetPhrase,
        usageMeaning: { en: payload.sourceText.trim(), hi: payload.sourceText.trim() },
      }],
      challenges: [],
      reviewed: false,
    };
    const result = await evaluateChallenge({
      story,
      challenge: {
        id: "say-your-phrase",
        promptGujarati: targetPhrase,
        promptSupport: { en: payload.sourceText.trim(), hi: payload.sourceText.trim() },
        targetPhraseIds: ["your-phrase"],
        acceptedAnswers: [targetPhrase],
        expectedMeaning: `Say the same meaning as the learner's phrase: ${JSON.stringify(payload.sourceText.trim())}`,
        hint: { en: `Listen again, then try: ${targetPhrase}`, hi: `फिर से सुनो और बोलकर देखो: ${targetPhrase}` },
      },
      transcript: payload.transcript,
      supportLanguage,
      attempt: 0,
      learningLanguage: learningLanguage.code,
    }, askSarvamEvaluator);
    return Response.json({ ...result, targetPhrase });
  } catch (error) {
    const status = error instanceof SarvamApiError ? error.status : 502;
    return Response.json({ error: "Dadi could not review that try just now. Please try again." }, { status });
  }
}
