import { getChallengeById, getLevelByNumber, getStoryById } from "@/lib/content";
import { evaluateChallenge } from "@/lib/evaluate";
import { checkRateLimit, clientKey } from "@/lib/rate-limit";
import { askSarvamEvaluator } from "@/lib/sarvam/evaluate-model";
import type { Challenge, Story, SupportLanguage } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const rate = checkRateLimit(clientKey(request, "evaluate"), 30, 60_000);
  if (!rate.allowed) {
    return Response.json(
      { error: "Dadi needs a quick breather. Try again in a moment." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
    );
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid evaluation request." }, { status: 400 });
  }

  if (typeof body !== "object" || body === null) {
    return Response.json({ error: "Invalid evaluation request." }, { status: 400 });
  }

  const payload = body as {
    storyId?: unknown;
    challengeId?: unknown;
    phraseId?: unknown;
    levelNumber?: unknown;
    transcript?: unknown;
    supportLanguage?: unknown;
    attempt?: unknown;
  };

  if (typeof payload.transcript !== "string") {
    return Response.json({ error: "Missing transcript." }, { status: 400 });
  }

  if (payload.transcript.length > 500) {
    return Response.json({ error: "That answer is too long. Try a short phrase." }, { status: 400 });
  }

  const supportLanguage: SupportLanguage = payload.supportLanguage === "hi" ? "hi" : "en";
  const attempt =
    typeof payload.attempt === "number" && Number.isFinite(payload.attempt) && payload.attempt >= 0
      ? Math.floor(payload.attempt)
      : 0;

  let story: Story;
  let challenge: Challenge;

  if (typeof payload.levelNumber === "number" && Number.isInteger(payload.levelNumber)) {
    const levelItem = getLevelByNumber(payload.levelNumber);
    if (!levelItem) {
      return Response.json({ error: "Level not found." }, { status: 404 });
    }
    story = {
      id: levelItem.id,
      order: levelItem.level,
      title: levelItem.chapterTitle,
      description: levelItem.meaning,
      intro: { gujarati: "", support: levelItem.meaning },
      phrases: [
        {
          id: levelItem.id,
          gujarati: levelItem.gujarati,
          transliteration: levelItem.transliteration,
          meaning: levelItem.meaning,
          usage: levelItem.gujarati,
          usageMeaning: levelItem.meaning,
        },
      ],
      challenges: [],
      reviewed: levelItem.reviewed,
    };
    challenge = {
      id: levelItem.id,
      promptGujarati: levelItem.gujarati,
      promptSupport: levelItem.meaning,
      targetPhraseIds: [levelItem.id],
      acceptedAnswers: levelItem.acceptedAnswers,
      expectedMeaning: `The learner repeats the Gujarati sentence "${levelItem.gujarati}" (${levelItem.meaning.en}).`,
      hint: levelItem.hint,
    };
  } else if (typeof payload.storyId === "string" && typeof payload.challengeId === "string") {
    const found = getChallengeById(payload.storyId, payload.challengeId);
    if (!found) {
      return Response.json({ error: "Challenge not found." }, { status: 404 });
    }
    story = found.story;
    challenge = found.challenge;
  } else if (typeof payload.storyId === "string" && typeof payload.phraseId === "string") {
    const foundStory = getStoryById(payload.storyId);
    const phrase = foundStory?.phrases.find((item) => item.id === payload.phraseId);
    if (!foundStory || !phrase) {
      return Response.json({ error: "Phrase not found." }, { status: 404 });
    }
    story = foundStory;
    const targetSentence = phrase.usage.trim() || phrase.gujarati;
    challenge = {
      id: phrase.id,
      promptGujarati: targetSentence,
      promptSupport: phrase.usageMeaning,
      targetPhraseIds: [phrase.id],
      acceptedAnswers: [targetSentence],
      expectedMeaning: `The learner repeats the Gujarati sentence "${targetSentence}" (${phrase.usageMeaning.en}).`,
      hint: {
        en: `Listen again and try saying the sentence: ${targetSentence}`,
        hi: `फिर से सुनो और पूरा वाक्य बोलकर देखो: ${targetSentence}`,
      },
    };
  } else {
    return Response.json({ error: "Missing challenge details." }, { status: 400 });
  }

  const result = await evaluateChallenge(
    {
      story,
      challenge,
      transcript: payload.transcript,
      supportLanguage,
      attempt,
    },
    askSarvamEvaluator,
  );

  return Response.json(result);
}
