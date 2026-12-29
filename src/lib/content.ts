import familyDinnerContent from "@/content/family-dinner.json";
import levelsContent from "@/content/levels.json";
import uttarayanContent from "@/content/uttarayan.json";
import visitingDadiContent from "@/content/visiting-dadi.json";
import type { LevelItem, Phrase, Story } from "@/lib/types";
import type { LearningLanguage } from "@/lib/languages";

export const uttarayanStory: Story = uttarayanContent;
export const familyDinnerStory: Story = familyDinnerContent;
export const visitingDadiStory: Story = visitingDadiContent;
export const allLevels: readonly LevelItem[] = levelsContent as LevelItem[];

export function getLevelByNumber(levelNumber: number): LevelItem | null {
  return allLevels.find((item) => item.level === levelNumber) ?? null;
}

export const allStories: readonly Story[] = [
  uttarayanStory,
  familyDinnerStory,
  visitingDadiStory,
];

export const orderedStoryIds = allStories.map((story) => story.id);

export function getStoryById(id: string): Story | null {
  return allStories.find((story) => story.id === id) ?? null;
}

export function getNextStory(story: Story): Story | null {
  return allStories.find((item) => item.order === story.order + 1) ?? null;
}

export function isKnownStoryId(id: string): boolean {
  return allStories.some((story) => story.id === id);
}

export function speakableFileName(contentId: string): string {
  return contentId.replace(/:/g, "-");
}

export function localizedAudioFileName(contentId: string, learningLanguage: LearningLanguage): string {
  const fileName = speakableFileName(contentId);
  return learningLanguage === "gu-IN" ? fileName : `${fileName}-${learningLanguage}`;
}

export type SpeakableLine = {
  contentId: string;
  text: string;
  fileName: string;
};

function speakableLine(contentId: string, text: string): SpeakableLine | null {
  const trimmed = text.trim();
  if (!trimmed) return null;
  return {
    contentId,
    text: trimmed,
    fileName: speakableFileName(contentId),
  };
}

export function listSpeakableLines(story: Story = uttarayanStory): SpeakableLine[] {
  const lines: SpeakableLine[] = [];
  const narration = story.narration && speakableLine(`${story.id}:story`, story.narration.gujarati);
  if (narration) lines.push(narration);
  const intro = speakableLine(`${story.id}:intro`, story.intro.gujarati);
  if (intro) lines.push(intro);

  for (const phrase of story.phrases) {
    const word = speakableLine(`${story.id}:${phrase.id}`, phrase.gujarati);
    const usage = speakableLine(`${story.id}:${phrase.id}:usage`, phrase.usage);
    if (word) lines.push(word);
    if (usage) lines.push(usage);
  }

  for (const challenge of story.challenges) {
    const prompt = speakableLine(`${story.id}:${challenge.id}`, challenge.promptGujarati);
    if (prompt) lines.push(prompt);
  }

  return lines;
}

export function getChallengeById(storyId: string, challengeId: string) {
  const story = getStoryById(storyId);
  if (!story) return null;
  const challenge = story.challenges.find((item) => item.id === challengeId) ?? null;
  if (!challenge) return null;
  return { story, challenge };
}

export function getSpeakableLine(contentId: string): SpeakableLine | null {
  if (!/^[a-z0-9:-]{1,80}$/.test(contentId)) return null;
  if (contentId.startsWith("level-")) {
    const num = Number(contentId.slice(6));
    const levelItem = Number.isInteger(num) ? getLevelByNumber(num) : null;
    return levelItem ? speakableLine(levelItem.id, levelItem.gujarati) : null;
  }
  for (const story of allStories) {
    const match = listSpeakableLines(story).find((item) => item.contentId === contentId);
    if (match) return match;
  }
  return null;
}

export type PhraseLessonItem = Phrase & {
  contentId: string;
  usageContentId: string;
  fileName: string;
  usageFileName: string;
};

export function phraseLessonItems(story: Story): PhraseLessonItem[] {
  return story.phrases.map((phrase) => {
    const contentId = `${story.id}:${phrase.id}`;
    const usageContentId = `${story.id}:${phrase.id}:usage`;
    return {
      ...phrase,
      contentId,
      usageContentId,
      fileName: speakableFileName(contentId),
      usageFileName: speakableFileName(usageContentId),
    };
  });
}
