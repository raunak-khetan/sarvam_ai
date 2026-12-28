"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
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
import { getLearningLanguage } from "@/lib/languages";
import SignOutButton from "@/components/SignOutButton";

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
  const [localizedCards, setLocalizedCards] = useState<{ language: string | null; cards: Record<string, { title: string; description: string }> }>({ language: null, cards: {} });
  const profile = parseLearnerProfile(savedProfileData);
  const learningLanguageCode = profile?.learningLanguage;
  const supportLanguageCode = profile?.supportLanguage;
  const progress = parseProgress(savedProgressData);
  const hasProfile = profile !== null;

  useEffect(() => {
    if (!hasProfile) router.replace("/auth?next=/journey");
  }, [hasProfile, router]);

  useEffect(() => {
    if (!learningLanguageCode || learningLanguageCode === "gu-IN" || !supportLanguageCode) return;
    let active = true;
    Promise.all(storyCards.map(async ({ story }) => {
      const response = await fetch("/api/story-language", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ storyId: story.id, learningLanguage: learningLanguageCode, supportLanguage: supportLanguageCode, metadataOnly: true }),
      });
      const data: unknown = await response.json().catch(() => null);
      if (!response.ok || !data || typeof data !== "object" || !("title" in data) || typeof data.title !== "string" || !("description" in data) || typeof data.description !== "string") {
        throw new Error("Story titles are not ready yet.");
      }
      return [story.id, { title: data.title, description: data.description }] as const;
    }))
      .then((entries) => { if (active) setLocalizedCards({ language: learningLanguageCode, cards: Object.fromEntries(entries) }); })
      .catch(() => { if (active) setLocalizedCards({ language: learningLanguageCode, cards: {} }); });
    return () => { active = false; };
  }, [learningLanguageCode, supportLanguageCode]);

  if (!profile) {
    return <main className="app-shell app-loading" aria-live="polite">Getting your journey ready…</main>;
  }

  const greetingName = profile.nickname || "friend";
  const language = profile.supportLanguage;
  const learningLanguage = getLearningLanguage(profile.learningLanguage);
  const targetCards = localizedCards.language === profile.learningLanguage ? localizedCards.cards : {};
  const levelsDone = progress.completedLevels.length;
  const nextLevel = allLevels.find((item) =>
    isLevelUnlocked(item.level, progress) && !progress.completedLevels.includes(item.level),
  )?.level ?? 1;
  const progressPercent = Math.round((levelsDone / allLevels.length) * 100);
  const storiesAvailable = allStories.length;

  return (
    <main className="app-shell journey-shell">
      <header className="app-header">
        <Link className="wordmark app-wordmark" href="/" aria-label="Apni Boli home">
          <span className="wordmark-mark" aria-hidden="true">✳</span>
          <span>apni boli</span>
        </Link>
        <div className="journey-account-actions"><Link className="settings-link" href="/onboarding?edit=1">Edit my profile</Link><SignOutButton /></div>
      </header>

      <section className="journey-welcome">
        <div className="welcome-copy">
          <p className="eyebrow">Your {learningLanguage?.name ?? "language"} story journey</p>
          <h1>Namaste, {greetingName}.</h1>
          <p>Dadi’s saved you a spot. Pick a story, settle in, and tell it back in your language.</p>
          <div className="learner-tags">
            <span>Stories from home</span>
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

      <section className="progress-overview" aria-label="50-level speaking game">
        <div className="progress-heading">
          <div>
            <p className="eyebrow">Mode 1 · Playful speaking game</p>
            <h2>50 Speaking Levels</h2>
          </div>
          <span className="progress-count">{levelsDone} of {allLevels.length} levels cleared</span>
        </div>
        <div className="progress-track" aria-label={`${progressPercent} percent complete`}>
          <span style={{ width: `${progressPercent}%` }} />
        </div>
        <div className="progress-stats">
          <div><strong>{levelsDone}</strong><span>Levels cleared</span></div>
          <div><strong>{storiesAvailable}</strong><span>Story boards</span></div>
          <div><strong>{storiesAvailable}</strong><span>Story boards</span></div>
        </div>
        <div className="journey-mode-actions">
          <Link className="button app-primary-button learn-next" href="/levels">
            Open 50-Level Game <span aria-hidden="true">→</span>
          </Link>
          <Link className="button learn-secondary" href={`/levels/${nextLevel}`}>
            Play Level {nextLevel}
          </Link>
        </div>
      </section>

      <section className="journey-personal-practice">
        <div className="personal-practice-copy">
          <p className="eyebrow">A practice space for your own words</p>
          <h2>What do you want to say today?</h2>
          <p>Write it in English or Hindi. Hear Dadi say it in {learningLanguage?.name}, then speak it back for gentle feedback.</p>
          <Link className="button app-primary-button" href="/practice">Practise my own phrase <span aria-hidden="true">→</span></Link>
        </div>
        <div className="personal-practice-art"><span aria-hidden="true">“</span><Image src="/ai%20dadi.png" alt="Dadi is ready to practise your own phrase" width={420} height={420} /></div>
      </section>

      <section className="journey-stories" aria-labelledby="stories-title">
        <div className="progress-heading">
          <div>
            <p className="eyebrow">Mode 2 · Story boards</p>
            <h2 id="stories-title">Listen, imagine, and tell it back.</h2>
          </div>
          <span className="journey-language-pill"><span aria-hidden="true">✳</span> All stories open anytime</span>
        </div>
        <div className="journey-story-grid">
          {storyCards.map((card) => {
            const { story } = card;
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
                    <span className="available-badge">Story Board</span>
                  </div>
                  <h3 lang={profile.learningLanguage}>{targetCards[story.id]?.title ?? story.title[language]}</h3>
                  <p className="story-subtitle">{card.subtitle} · listen, read, retell</p>
                  <p lang={profile.learningLanguage}>{targetCards[story.id]?.description ?? story.description[language]}</p>
                  <Link className="first-story-note" href={`/story/${story.id}`}>
                    <span aria-hidden="true">✦</span>
                    Open today’s story board{" "}
                    <span className="story-link-arrow" aria-hidden="true">→</span>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <footer className="journey-footer">
        <span>One story at a time, closer to home.</span>
        <Link href="/">Back to Apni Boli</Link>
      </footer>
    </main>
  );
}
