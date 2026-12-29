"use client";

import { useEffect, useState } from "react";
import type { Story, SupportLanguage } from "@/lib/types";
import type { LearningLanguage } from "@/lib/languages";

type LocalizedLesson = {
  storyId: string;
  language: LearningLanguage;
  phrases: Story["phrases"];
  challenges: Story["challenges"];
};

export function useLocalizedStory(story: Story, learningLanguage: LearningLanguage, supportLanguage: SupportLanguage) {
  const [lesson, setLesson] = useState<LocalizedLesson | null>(null);
  const [error, setError] = useState<{ storyId: string; language: LearningLanguage; message: string } | null>(null);

  useEffect(() => {
    if (learningLanguage === "gu-IN") return;

    let active = true;
    fetch("/api/story-language", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ storyId: story.id, learningLanguage, supportLanguage, lessonOnly: true }),
    })
      .then(async (response) => {
        const data: unknown = await response.json().catch(() => null);
        if (!response.ok || !data || typeof data !== "object" || !("phrases" in data) || !Array.isArray(data.phrases) || !("challenges" in data) || !Array.isArray(data.challenges)) {
          throw new Error("This lesson could not be prepared in your selected language. Please try again.");
        }
        return data as { phrases: Story["phrases"]; challenges: Story["challenges"] };
      })
      .then((data) => {
        if (active) setLesson({ storyId: story.id, language: learningLanguage, phrases: data.phrases, challenges: data.challenges });
      })
      .catch((caught: unknown) => {
        if (active) setError({
          storyId: story.id,
          language: learningLanguage,
          message: caught instanceof Error ? caught.message : "This lesson could not be prepared in your selected language.",
        });
      });
    return () => { active = false; };
  }, [learningLanguage, story, supportLanguage]);

  const current = lesson?.storyId === story.id && lesson.language === learningLanguage ? lesson : null;
  const activeError = error?.storyId === story.id && error.language === learningLanguage ? error.message : "";
  return {
    story: learningLanguage === "gu-IN"
      ? story
      : current ? { ...story, phrases: current.phrases, challenges: current.challenges } : null,
    error: activeError,
  };
}
