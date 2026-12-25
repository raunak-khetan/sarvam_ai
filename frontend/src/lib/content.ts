import uttarayanContent from "@/content/uttarayan.json";
import type { Phrase, Story } from "@/lib/types";

export const uttarayanStory: Story = uttarayanContent;

const stories = [uttarayanStory];
const knownStoryIds = ["uttarayan", "family-dinner", "visiting-dadi"];

export function getStoryById(id: string): Story | null {
  return stories.find((story) => story.id === id) ?? null;
}

export function isKnownStoryId(id: string): boolean {
  return knownStoryIds.some((storyId) => storyId === id);
}

export function speakableFileName(contentId: string): string {
  return contentId.replace(/:/g, "-");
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
  const intro = speakableLine(`${story.id}:intro`, story.intro.gujarati);
  if (intro) lines.push(intro);

  for (const phrase of story.phrases) {
    const word = speakableLine(`${story.id}:${phrase.id}`, phrase.gujarati);
    const usage = speakableLine(`${story.id}:${phrase.id}:usage`, phrase.usage);
    if (word) lines.push(word);
    if (usage) lines.push(usage);
  }

  return lines;
}

export function getSpeakableLine(contentId: string): SpeakableLine | null {
  if (!/^[a-z0-9:-]{1,80}$/.test(contentId)) return null;
  for (const story of stories) {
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
