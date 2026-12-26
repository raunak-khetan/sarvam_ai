import assert from "node:assert/strict";
import test from "node:test";
import levelsJson from "../../content/levels.json" with { type: "json" };
import uttarayan from "../../content/uttarayan.json" with { type: "json" };
import { evaluateChallenge } from "../evaluate.ts";
import {
  completeStoryIfReady,
  emptyProgress,
  isLevelUnlocked,
  isStoryUnlocked,
  recordChallengeAttempt,
  recordLevelPassed,
} from "../progress.ts";
import { checkRateLimit, resetRateLimitsForTest } from "../rate-limit.ts";
import { generateTutorLine } from "../tutor.ts";
import type { LevelItem, Story } from "../types.ts";

const story = uttarayan as Story;
const challenge1 = story.challenges[0];

test("exact match passes without calling the model", async () => {
  let modelCalled = false;
  const result = await evaluateChallenge(
    {
      story,
      challenge: challenge1,
      transcript: "  પતંગ! ",
      supportLanguage: "en",
      attempt: 0,
    },
    async () => {
      modelCalled = true;
      return {};
    },
  );

  assert.equal(modelCalled, false);
  assert.equal(result.result, "pass");
  assert.equal(result.feedbackGujarati, "શાબાશ!");
});

test("empty transcript returns retry without calling the model", async () => {
  let modelCalled = false;
  const result = await evaluateChallenge(
    {
      story,
      challenge: challenge1,
      transcript: "   ",
      supportLanguage: "en",
      attempt: 0,
    },
    async () => {
      modelCalled = true;
      return {};
    },
  );

  assert.equal(modelCalled, false);
  assert.equal(result.result, "retry");
  assert.equal(result.transcript, "");
});

test("unrelated answer returns retry on early attempt and needs_help after 2 unsuccessful attempts", async () => {
  const first = await evaluateChallenge(
    {
      story,
      challenge: challenge1,
      transcript: "હું ઘરે છું",
      supportLanguage: "en",
      attempt: 0,
    },
    async () => ({
      result: "needs_help",
      feedbackGujarati: "ફરી પ્રયાસ કરો",
      feedbackSupport: "That's a different phrase. Try again!",
      hint: "Starts with pa.",
    }),
  );

  assert.equal(first.result, "needs_help");

  const retryAttempt = await evaluateChallenge(
    {
      story,
      challenge: challenge1,
      transcript: "ઘર",
      supportLanguage: "en",
      attempt: 0,
    },
    async () => ({
      result: "retry",
      feedbackGujarati: "ફરી પ્રયાસ કરો",
      feedbackSupport: "Close, try again!",
      hint: "Starts with pa.",
    }),
  );
  assert.equal(retryAttempt.result, "retry");

  const afterTwoFails = await evaluateChallenge(
    {
      story,
      challenge: challenge1,
      transcript: "ઘર",
      supportLanguage: "en",
      attempt: 2,
    },
    async () => ({
      result: "retry",
      feedbackGujarati: "ફરી પ્રયાસ કરો",
      feedbackSupport: "Close, try again!",
      hint: "Starts with pa.",
    }),
  );
  assert.equal(afterTwoFails.result, "needs_help");
  assert.equal(afterTwoFails.hint, challenge1.hint.en);
});

test("model failure falls back safely to retry", async () => {
  const result = await evaluateChallenge(
    {
      story,
      challenge: challenge1,
      transcript: "કંઈક અલગ",
      supportLanguage: "hi",
      attempt: 1,
    },
    async () => {
      throw new Error("Network timeout");
    },
  );

  assert.equal(result.result, "retry");
  assert.equal(result.feedbackGujarati, "ફરી પ્રયાસ કરો");
});

test("unlock rule keeps Story 2 locked until all Story 1 challenges pass", () => {
  const ordered = ["uttarayan", "family-dinner", "visiting-dadi"];
  let progress = emptyProgress();

  assert.equal(isStoryUnlocked(1, progress, ordered), true);
  assert.equal(isStoryUnlocked(2, progress, ordered), false);
  assert.equal(isStoryUnlocked(3, progress, ordered), false);

  progress = recordChallengeAttempt(progress, story.id, story.challenges[0].id, true);
  progress = completeStoryIfReady(progress, story);
  assert.equal(isStoryUnlocked(2, progress, ordered), false);

  progress = recordChallengeAttempt(progress, story.id, story.challenges[1].id, true);
  progress = completeStoryIfReady(progress, story);
  assert.equal(progress.completedStories.includes("uttarayan"), true);
  assert.equal(isStoryUnlocked(2, progress, ordered), true);
  assert.equal(isStoryUnlocked(3, progress, ordered), false);
});

test("tutor falls back to stored line when model throws", async () => {
  const line = await generateTutorLine(
    {
      story,
      event: "celebrate",
      supportLanguage: "en",
      level: "beginner",
    },
    async () => {
      throw new Error("API down");
    },
  );

  assert.equal(line.gujarati, "શાબાશ!");
  assert.equal(line.support.length > 0, true);
});

test("rate limiter blocks after exceeding window limit", () => {
  resetRateLimitsForTest();
  assert.equal(checkRateLimit("test:1", 2, 10_000, 1000).allowed, true);
  assert.equal(checkRateLimit("test:1", 2, 10_000, 1001).allowed, true);
  const blocked = checkRateLimit("test:1", 2, 10_000, 1002);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.retryAfterSeconds >= 1, true);
});

test("50-level path unlocks sequentially as each level is cleared", () => {
  const levels = levelsJson as LevelItem[];
  assert.equal(levels.length, 50);

  let progress = emptyProgress();
  assert.equal(isLevelUnlocked(1, progress), true);
  assert.equal(isLevelUnlocked(2, progress), false);

  progress = recordLevelPassed(progress, 1);
  assert.equal(isLevelUnlocked(2, progress), true);
  assert.equal(isLevelUnlocked(3, progress), false);
});
