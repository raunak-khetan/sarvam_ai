import type { LearningLanguage } from "@/lib/languages";

export type SupportLanguage = "en" | "hi";
export type LearnerLevel = "beginner" | "understands";
export type { LearningLanguage } from "@/lib/languages";

export type Localized = {
  en: string;
  hi: string;
};

export type LearnerProfile = {
  nickname?: string;
  learningLanguage: LearningLanguage;
  supportLanguage: SupportLanguage;
  level: LearnerLevel;
};

export type Phrase = {
  id: string;
  gujarati: string;
  transliteration: string;
  meaning: Localized;
  usage: string;
  usageMeaning: Localized;
};

export type Challenge = {
  id: string;
  promptGujarati: string;
  promptSupport: Localized;
  targetPhraseIds: string[];
  acceptedAnswers: string[];
  expectedMeaning: string;
  hint: Localized;
};

export type Story = {
  id: string;
  order: number;
  title: Localized;
  description: Localized;
  intro: {
    gujarati: string;
    support: Localized;
  };
  narration?: {
    titleGujarati: string;
    title: Localized;
    gujarati: string;
    support: Localized;
    reviewed: boolean;
  };
  phrases: Phrase[];
  challenges: Challenge[];
  reviewed: boolean;
};

export type EvalResult = {
  result: "pass" | "retry" | "needs_help";
  transcript: string;
  feedbackGujarati: string;
  feedbackSupport: string;
  hint?: string;
};

export type LevelItem = {
  id: string;
  level: number;
  chapter: number;
  chapterTitle: Localized;
  gujarati: string;
  transliteration: string;
  meaning: Localized;
  acceptedAnswers: string[];
  hint: Localized;
  reviewed: boolean;
};

export type Progress = {
  completedStories: string[];
  passedChallenges: string[];
  completedLevels: number[];
  attempts: Record<string, number>;
};
