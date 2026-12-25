import uttarayanContent from "@/content/uttarayan.json";
import type { Story } from "@/lib/types";

export const uttarayanStory: Story = uttarayanContent;

const knownStoryIds = ["uttarayan", "family-dinner", "visiting-dadi"];

export function getStoryById(id: string): Story | null {
  return id === uttarayanStory.id ? uttarayanStory : null;
}

export function isKnownStoryId(id: string): boolean {
  return knownStoryIds.some((storyId) => storyId === id);
}
