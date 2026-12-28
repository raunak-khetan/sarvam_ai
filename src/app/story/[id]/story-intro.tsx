"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import DailyStoryBoard from "./daily-story-board";
import {
  getLearnerProfileSnapshot,
  getServerLearnerProfileSnapshot,
  parseLearnerProfile,
  subscribeToLearnerProfile,
} from "@/lib/learner";
import type { Story } from "@/lib/types";

const storyImages: Record<string, { src: string; alt: string }> = {
  uttarayan: { src: "/kite.png", alt: "A colorful kite for the Uttarayan festival" },
  "family-dinner": { src: "/dish.png", alt: "A warm family meal on a plate" },
  "visiting-dadi": { src: "/gate.png", alt: "An inviting home gate for visiting Dadi" },
};

type StoryIntroProps = {
  story: Story;
};

const introCopy = {
  en: {
    back: "Back to your journey",
    storyLabel: (order: number) => `Story ${String(order).padStart(2, "0")}`,
  },
  hi: {
    back: "अपनी यात्रा पर वापस",
    storyLabel: (order: number) => `कहानी ${String(order).padStart(2, "0")}`,
  },
} as const;

export default function StoryIntro({ story }: StoryIntroProps) {
  const router = useRouter();
  const savedProfileData = useSyncExternalStore(
    subscribeToLearnerProfile,
    getLearnerProfileSnapshot,
    getServerLearnerProfileSnapshot,
  );
  const profile = parseLearnerProfile(savedProfileData);
  const [tutorSupport, setTutorSupport] = useState<string | null>(null);

  useEffect(() => {
    if (!profile) {
      router.replace("/onboarding");
    }
  }, [profile, router]);

  useEffect(() => {
    if (!profile) return;
    let active = true;
    fetch("/api/tutor", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        storyId: story.id,
        event: "intro",
        supportLanguage: profile.supportLanguage,
        level: profile.level,
      }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: unknown) => {
        if (!active || !data || typeof data !== "object" || !("support" in data)) return;
        if (typeof data.support === "string" && data.support.trim()) {
          setTutorSupport(data.support.trim());
        }
      })
      .catch(() => {
        // Stored intro text remains displayed on network/API failure.
      });
    return () => {
      active = false;
    };
  }, [profile, story.id]);

  if (!profile) {
    return <main className="app-shell app-loading" aria-live="polite">Getting your story ready…</main>;
  }

  const language = profile.supportLanguage;
  const text = introCopy[language];
  const art = storyImages[story.id] ?? storyImages.uttarayan;

  return (
    <main className="story-intro-shell">
      <header className="app-header">
        <Link className="wordmark app-wordmark" href="/" aria-label="Apni Boli home">
          <span className="wordmark-mark" aria-hidden="true">✳</span>
          <span>apni boli</span>
        </Link>
        <Link className="settings-link" href="/journey">{text.back}</Link>
      </header>

      <section className="story-intro-layout story-intro-layout--daily" aria-labelledby="story-intro-title">
        <div className="story-intro-art">
          <div className="story-intro-kite">
            <Image src={art.src} alt={art.alt} width={1024} height={1024} priority />
          </div>
          <div className="story-intro-dadi">
            <Image src="/ai%20dadi.png" alt="Dadi, your learning guide" width={1536} height={1536} priority />
          </div>
        </div>

        <div className="story-intro-copy">
          <p className="eyebrow">{text.storyLabel(story.order)}</p>
          <h1 id="story-intro-title">{story.title[language]}</h1>
          <p className="story-intro-description">{story.description[language]}</p>
          <div className="story-intro-guide">
            <span className="guide-sparkle" aria-hidden="true">✳</span>
            <p>{tutorSupport || story.intro.support[language]}</p>
          </div>
          <Link className="story-intro-back" href="/journey">{text.back}</Link>
        </div>
      </section>
      <DailyStoryBoard
        key={`${story.id}:${profile.learningLanguage}`}
        story={story}
        supportLanguage={language}
        learningLanguage={profile.learningLanguage}
      />
    </main>
  );
}
