import type { Progress, Story } from "@/lib/types";

const PROGRESS_STORAGE_KEY = "apni-boli:progress";
const PROGRESS_UPDATED_EVENT = "apni-boli:progress-updated";

export function emptyProgress(): Progress {
  return {
    completedStories: [],
    passedChallenges: [],
    completedLevels: [],
    attempts: {},
  };
}

export function parseProgress(raw: string | null): Progress {
  if (!raw) return emptyProgress();

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return emptyProgress();
  }

  if (!parsed || typeof parsed !== "object") return emptyProgress();
  const data = parsed as {
    completedStories?: unknown;
    passedChallenges?: unknown;
    completedLevels?: unknown;
    attempts?: unknown;
  };

  const completedStories = Array.isArray(data.completedStories)
    ? data.completedStories.filter((item): item is string => typeof item === "string")
    : [];
  const passedChallenges = Array.isArray(data.passedChallenges)
    ? data.passedChallenges.filter((item): item is string => typeof item === "string")
    : [];
  const completedLevels = Array.isArray(data.completedLevels)
    ? data.completedLevels.filter(
        (item): item is number => typeof item === "number" && Number.isInteger(item) && item > 0,
      )
    : [];
  const attempts: Record<string, number> = {};

  if (data.attempts && typeof data.attempts === "object" && !Array.isArray(data.attempts)) {
    for (const [key, value] of Object.entries(data.attempts)) {
      if (typeof value === "number" && Number.isFinite(value) && value >= 0) {
        attempts[key] = Math.floor(value);
      }
    }
  }

  return { completedStories, passedChallenges, completedLevels, attempts };
}

export function challengeKey(storyId: string, challengeId: string): string {
  return `${storyId}:${challengeId}`;
}

export function recordChallengeAttempt(
  progress: Progress,
  storyId: string,
  challengeId: string,
  passed: boolean,
): Progress {
  const key = challengeKey(storyId, challengeId);
  const nextAttempts = {
    ...progress.attempts,
    [key]: (progress.attempts[key] ?? 0) + 1,
  };
  const passedChallenges =
    passed && !progress.passedChallenges.includes(key)
      ? [...progress.passedChallenges, key]
      : progress.passedChallenges;

  return {
    completedStories: [...progress.completedStories],
    passedChallenges,
    completedLevels: [...progress.completedLevels],
    attempts: nextAttempts,
  };
}

export function isLevelUnlocked(levelNumber: number, progress: Progress): boolean {
  if (levelNumber <= 1) return true;
  return progress.completedLevels.includes(levelNumber - 1);
}

export function recordLevelPassed(progress: Progress, levelNumber: number): Progress {
  const completedLevels = progress.completedLevels.includes(levelNumber)
    ? [...progress.completedLevels]
    : [...progress.completedLevels, levelNumber];
  return {
    ...progress,
    completedLevels,
  };
}

export function completeStoryIfReady(progress: Progress, story: Story): Progress {
  if (story.challenges.length === 0) return progress;
  const allPassed = story.challenges.every((challenge) =>
    progress.passedChallenges.includes(challengeKey(story.id, challenge.id)),
  );
  if (!allPassed || progress.completedStories.includes(story.id)) {
    return progress;
  }

  return {
    ...progress,
    completedStories: [...progress.completedStories, story.id],
  };
}

export function isStoryUnlocked(
  storyOrder: number,
  progress: Progress,
  orderedStoryIds: readonly string[],
): boolean {
  if (storyOrder <= 1) return true;
  const previousStoryId = orderedStoryIds[storyOrder - 2];
  if (!previousStoryId) return false;
  return progress.completedStories.includes(previousStoryId);
}

export function saveProgress(progress: Progress): void {
  window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  window.dispatchEvent(new Event(PROGRESS_UPDATED_EVENT));
  void fetch("/api/account/progress", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ progress }),
    keepalive: true,
  }).catch(() => undefined);
}

export function hydrateProgress(raw: string | null): void {
  if (raw === null) window.localStorage.removeItem(PROGRESS_STORAGE_KEY);
  else window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(parseProgress(raw)));
  window.dispatchEvent(new Event(PROGRESS_UPDATED_EVENT));
}

export function subscribeToProgress(onChange: () => void): () => void {
  window.addEventListener("storage", onChange);
  window.addEventListener(PROGRESS_UPDATED_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(PROGRESS_UPDATED_EVENT, onChange);
  };
}

export function getProgressSnapshot(): string | null {
  return window.localStorage.getItem(PROGRESS_STORAGE_KEY);
}

export function getServerProgressSnapshot(): null {
  return null;
}
