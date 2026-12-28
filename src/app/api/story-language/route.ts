import { getStoryById } from "@/lib/content";
import { getLearningLanguage } from "@/lib/languages";
import { checkRateLimit, clientKey } from "@/lib/rate-limit";
import { SarvamApiError } from "@/lib/sarvam/client";
import { translateLongText } from "@/lib/sarvam/translate";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const rate = checkRateLimit(clientKey(request, "story-language"), 12, 60_000);
  if (!rate.allowed) {
    return Response.json({ error: "This story needs a quick pause. Try again in a moment." }, { status: 429 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Choose a story to open." }, { status: 400 });
  }
  if (!body || typeof body !== "object") {
    return Response.json({ error: "Choose a story to open." }, { status: 400 });
  }
  const payload = body as { storyId?: unknown; learningLanguage?: unknown; supportLanguage?: unknown; metadataOnly?: unknown };
  if (typeof payload.storyId !== "string") {
    return Response.json({ error: "Choose a story to open." }, { status: 400 });
  }
  const story = getStoryById(payload.storyId);
  if (!story?.narration) {
    return Response.json({ error: "This story is not ready yet." }, { status: 404 });
  }
  const language = getLearningLanguage(payload.learningLanguage);
  if (!language) return Response.json({ error: "Choose a supported learning language." }, { status: 400 });

  if (language.code === "gu-IN") {
    return Response.json({
      title: story.narration.titleGujarati,
      narrative: story.narration.gujarati,
      description: story.description["en"],
      intro: story.intro.support[payload.supportLanguage === "hi" ? "hi" : "en"],
      reviewed: story.narration.reviewed,
      translated: false,
    });
  }

  try {
    const supportLanguage = payload.supportLanguage === "hi" ? "hi" : "en";
    const sourceSupportLanguage = supportLanguage === "hi" ? "hi-IN" : "en-IN";
    const [title, description, intro, narrative] = await Promise.all([
      translateLongText(story.narration.title.en, "en-IN", language.code),
      translateLongText(story.description[supportLanguage], sourceSupportLanguage, language.code),
      translateLongText(story.intro.support[supportLanguage], sourceSupportLanguage, language.code),
      payload.metadataOnly === true ? Promise.resolve("") : translateLongText(story.narration.gujarati, "gu-IN", language.code),
    ]);
    return Response.json({ title, description, intro, narrative, reviewed: false, translated: true });
  } catch (error) {
    const status = error instanceof SarvamApiError ? error.status : 502;
    return Response.json({ error: "We could not prepare this story in that language yet. Please try again." }, { status });
  }
}
