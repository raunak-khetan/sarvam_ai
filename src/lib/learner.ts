import type { LearnerProfile } from "@/lib/types";
import { normalizeLearningLanguage } from "@/lib/languages";

export type { LearnerProfile };

const PROFILE_STORAGE_KEY = "apni-boli:learner-profile";
const PROFILE_UPDATED_EVENT = "apni-boli:profile-updated";

export function saveLearnerProfile(profile: LearnerProfile | null): void {
  if (profile) window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  else window.localStorage.removeItem(PROFILE_STORAGE_KEY);
  window.dispatchEvent(new Event(PROFILE_UPDATED_EVENT));
}

export function subscribeToLearnerProfile(onChange: () => void): () => void {
  window.addEventListener("storage", onChange);
  window.addEventListener(PROFILE_UPDATED_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(PROFILE_UPDATED_EVENT, onChange);
  };
}

export function getLearnerProfileSnapshot(): string | null {
  return window.localStorage.getItem(PROFILE_STORAGE_KEY);
}

export function getServerLearnerProfileSnapshot(): null {
  return null;
}

export function parseLearnerProfile(savedProfile: string | null): LearnerProfile | null {
  if (!savedProfile) return null;

  let parsedProfile: unknown;
  try {
    parsedProfile = JSON.parse(savedProfile);
  } catch {
    return null;
  }
  if (!parsedProfile || typeof parsedProfile !== "object") return null;

  const profile = parsedProfile as {
    nickname?: unknown;
    learningLanguage?: unknown;
    supportLanguage?: unknown;
    level?: unknown;
    gujaratiLevel?: unknown;
  };
  const nickname = profile.nickname;
  const supportLanguage = profile.supportLanguage;
  const learningLanguage = normalizeLearningLanguage(profile.learningLanguage ?? "gu-IN");
  const level = profile.level ?? profile.gujaratiLevel;

  if (
    (nickname !== undefined && typeof nickname !== "string") ||
    (supportLanguage !== "en" && supportLanguage !== "hi") ||
    learningLanguage === null ||
    (level !== "beginner" && level !== "understands")
  ) {
    return null;
  }

  return {
    nickname: typeof nickname === "string" ? nickname : undefined,
    learningLanguage,
    supportLanguage,
    level,
  };
}

