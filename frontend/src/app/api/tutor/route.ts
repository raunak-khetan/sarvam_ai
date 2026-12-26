import { getStoryById } from "@/lib/content";
import { checkRateLimit, clientKey } from "@/lib/rate-limit";
import { askSarvamTutor } from "@/lib/sarvam/tutor-model";
import { generateTutorLine, type TutorEvent } from "@/lib/tutor";
import type { LearnerLevel, SupportLanguage } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const rate = checkRateLimit(clientKey(request, "tutor"), 30, 60_000);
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
    return Response.json({ error: "Invalid tutor request." }, { status: 400 });
  }

  if (typeof body !== "object" || body === null) {
    return Response.json({ error: "Invalid tutor request." }, { status: 400 });
  }

  const payload = body as {
    storyId?: unknown;
    event?: unknown;
    supportLanguage?: unknown;
    level?: unknown;
  };

  if (typeof payload.storyId !== "string") {
    return Response.json({ error: "Missing storyId." }, { status: 400 });
  }

  const story = getStoryById(payload.storyId);
  if (!story) {
    return Response.json({ error: "Story not found." }, { status: 404 });
  }

  const event: TutorEvent =
    payload.event === "hint" || payload.event === "celebrate" ? payload.event : "intro";
  const supportLanguage: SupportLanguage = payload.supportLanguage === "hi" ? "hi" : "en";
  const level: LearnerLevel = payload.level === "understands" ? "understands" : "beginner";

  const line = await generateTutorLine(
    { story, event, supportLanguage, level },
    askSarvamTutor,
  );

  return Response.json(line);
}
