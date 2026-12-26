"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import {
  allLevels,
  allStories,
  familyDinnerStory,
  uttarayanStory,
  visitingDadiStory,
} from "@/lib/content";
import {
  getLearnerProfileSnapshot,
  getServerLearnerProfileSnapshot,
  parseLearnerProfile,
  subscribeToLearnerProfile,
} from "@/lib/learner";
import {
  getProgressSnapshot,
  getServerProgressSnapshot,
  isLevelUnlocked,
  parseProgress,
  subscribeToProgress,
} from "@/lib/progress";

const storyCards = [
  {
    story: uttarayanStory,
    number: "01",
    subtitle: "Let’s fly a kite",
    label: "Kite festival",
    art: "story-art--kite",
    image: "/kite.png",
  },
  {
    story: familyDinnerStory,
    number: "02",
    subtitle: "Around the table",
    label: "At home",
    art: "story-art--dinner",
    image: "/dish.png",
  },
  {
    story: visitingDadiStory,
    number: "03",
    subtitle: "A visit with family",
    label: "With family",
    art: "story-art--visit",
    image: "/gate.png",
  },
];

export default function JourneyPage() {
  const router = useRouter();
  const savedProfileData = useSyncExternalStore(
    subscribeToLearnerProfile,
    getLearnerProfileSnapshot,
    getServerLearnerProfileSnapshot,
  );
  const savedProgressData = useSyncExternalStore(
    subscribeToProgress,
    getProgressSnapshot,
    getServerProgressSnapshot,
  );
  const profile = parseLearnerProfile(savedProfileData);
  const progress = parseProgress(savedProgressData);
  const hasProfile = profile !== null;

  useEffect(() => {
    if (!hasProfile) router.replace("/onboarding");
  }, [hasProfile, router]);

  if (!profile) {
    return <main className="app-shell app-loading" aria-live="polite">Getting your journey ready…</main>;
  }

  const greetingName = profile.nickname || "friend";
  const levelDescription =
    profile.level === "beginner"
      ? "Starting fresh"
      : "Building speaking confidence";
  const language = profile.supportLanguage;
  const levelsDone = progress.completedLevels.length;
  const nextLevel =
    allLevels.find((item) => isLevelUnlocked(item.level, progress) && !progress.completedLevels.includes(item.level))
      ?.level ?? 1;
  const completedCount = progress.completedStories.length;
  const progressPercent = Math.round((levelsDone / allLevels.length) * 100);
  const phrasesPracticed = allStories
    .filter((story) => progress.completedStories.includes(story.id))
    .reduce((sum, story) => sum + story.phrases.length, 0);

  return (
    <main className="app-shell journey-shell">
      <header className="app-header">
        <Link className="wordmark app-wordmark" href="/" aria-label="Apni Boli home">
          <span className="wordmark-mark" aria-hidden="true">✳</span>
          <span>apni boli</span>
        </Link>
        <Link className="settings-link" href="/onboarding">Edit my choices</Link>
      </header>

      <section className="journey-welcome">
        <div className="welcome-copy">
          <p className="eyebrow">Your Gujarati journey</p>
          <h1>Namaste, {greetingName}.</h1>
          <p>Dadi’s saved you a spot. Let’s bring a few more words into your day.</p>
          <div className="learner-tags">
            <span>{levelDescription}</span>
            <span>{profile.supportLanguage === "en" ? "English support" : "हिन्दी में मदद"}</span>
          </div>
        </div>
        <div className="welcome-dadi">
          <div className="welcome-dadi-glow" aria-hidden="true" />
          <Image
            src="/ai%20dadi.png"
            alt="Dadi is here to guide your learning journey"
            width={1536}
            height={1536}
            priority
          />
          <div className="dadi-speech-bubble">Ready when you are <span aria-hidden="true">♡</span></div>
        </div>
      </section>

      <section className="progress-overview" aria-label="50-level speaking path">
        <div className="progress-heading">
          <div>
            <p className="eyebrow">Mode 1 · Candy-Crush Speaking Path</p>
            <h2>50 Gujarati Levels</h2>
          </div>
          <span className="progress-count">{levelsDone} of {allLevels.length} levels cleared</span>
        </div>
        <div className="progress-track" aria-label={`${progressPercent} percent complete`}>
          <span style={{ width: `${progressPercent}%` }} />
        </div>
        <div className="progress-stats">
          <div><strong>{levelsDone}</strong><span>Levels cleared</span></div>
          <div><strong>{completedCount}</strong><span>Stories completed</span></div>
          <div><strong>{phrasesPracticed}</strong><span>Story sentences</span></div>
        </div>
        <div className="journey-mode-actions">
          <Link className="button app-primary-button learn-next" href="/levels">
            Open 50-Level Map <span aria-hidden="true">→</span>
          </Link>
          <Link className="button learn-secondary" href={`/levels/${nextLevel}`}>
            Play Level {nextLevel}
          </Link>
        </div>
      </section>

      <section className="journey-stories" aria-labelledby="stories-title">
        <div className="progress-heading">
          <div>
            <p className="eyebrow">Mode 2 · Daily Dadi Stories</p>
            <h2 id="stories-title">Stories rooted in Gujarat.</h2>
          </div>
          <span className="journey-language-pill"><span aria-hidden="true">✳</span> All stories open anytime</span>
        </div>
        <div className="journey-story-grid">
          {storyCards.map((card) => {
            const { story } = card;
            const completed = progress.completedStories.includes(story.id);
            return (
              <article
                className="journey-story-card journey-story-card--available"
                key={card.number}
              >
                <div className={`story-art ${card.art}`}>
                  <Image
                    className="story-illustration"
                    src={card.image}
                    alt=""
                    width={1024}
                    height={1024}
                    aria-hidden="true"
                  />
                  <span className="story-art-number" aria-hidden="true">{card.number}</span>
                </div>
                <div className="journey-story-copy">
                  <div className="journey-story-meta">
                    <span className="story-label">{card.label}</span>
                    <span className="available-badge">{completed ? "Completed ✓" : "Daily Story"}</span>
                  </div>
                  <h3>{story.title[language]}</h3>
                  <p className="story-subtitle">{card.subtitle}</p>
                  <p>{story.description[language]}</p>
                  <Link className="first-story-note" href={`/story/${story.id}`}>
                    <span aria-hidden="true">✦</span>
                    {completed ? "Read & play again" : "Listen to Dadi's story"}{" "}
                    <span className="story-link-arrow" aria-hidden="true">→</span>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <footer className="journey-footer">
        <span>One phrase at a time, closer to home.</span>
        <Link href="/">Back to Apni Boli</Link>
      </footer>
    </main>
  );
}
