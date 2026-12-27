import type { LearnerLevel, Story, SupportLanguage } from "@/lib/types";

export type TutorEvent = "intro" | "hint" | "celebrate";

export type TutorLine = {
  gujarati: string;
  support: string;
};

export type TutorInput = {
  story: Story;
  event: TutorEvent;
  supportLanguage: SupportLanguage;
  level: LearnerLevel;
};

export type AskTutor = (input: {
  systemPrompt: string;
  userPrompt: string;
}) => Promise<unknown>;

const TUTOR_SYSTEM_PROMPT = [
  "You are Dadi, a warm, patient Gujarati grandmother teaching a child.",
  "Write one short, encouraging line in Gujarati using only simple words from the story, plus a brief support-language line.",
  "Never shame or test with unreviewed grammar. Reply as JSON with keys gujarati and support.",
].join("\n");

export function fallbackTutorLine(input: TutorInput): TutorLine {
  const { story, event, supportLanguage } = input;
  if (event === "celebrate") {
    return supportLanguage === "hi"
      ? { gujarati: "શાબાશ!", support: "बहुत बढ़िया! दादी को तुम पर गर्व है।" }
      : { gujarati: "શાબાશ!", support: "Wonderful! Dadi is so proud of you." };
  }
  if (event === "hint") {
    const firstHint = story.challenges[0]?.hint[supportLanguage];
    return supportLanguage === "hi"
      ? {
          gujarati: "ફરી પ્રયાસ કરો!",
          support: firstHint || "एक बार फिर सुनकर धीरे-धीरे बोलो।",
        }
      : {
          gujarati: "ફરી પ્રયાસ કરો!",
          support: firstHint || "Listen once more and try saying it slowly.",
        };
  }
  return {
    gujarati: "આવો, શીખીએ!",
    support: story.intro.support[supportLanguage],
  };
}

export async function generateTutorLine(
  input: TutorInput,
  askModel?: AskTutor,
): Promise<TutorLine> {
  const fallback = fallbackTutorLine(input);
  if (!askModel) return fallback;

  try {
    const raw = await askModel({
      systemPrompt: TUTOR_SYSTEM_PROMPT,
      userPrompt: JSON.stringify({
        storyTitle: input.story.title[input.supportLanguage],
        event: input.event,
        supportLanguage: input.supportLanguage === "hi" ? "Hindi" : "English",
        level: input.level,
        phrases: input.story.phrases.map((p) => `${p.gujarati} (${p.meaning[input.supportLanguage]})`),
      }),
    });

    if (!raw || typeof raw !== "object") return fallback;
    const data = raw as { gujarati?: unknown; support?: unknown };
    const gujarati =
      typeof data.gujarati === "string" && data.gujarati.trim()
        ? data.gujarati.trim()
        : fallback.gujarati;
    const support =
      typeof data.support === "string" && data.support.trim()
        ? data.support.trim()
        : fallback.support;

    return { gujarati, support };
  } catch {
    return fallback;
  }
}
