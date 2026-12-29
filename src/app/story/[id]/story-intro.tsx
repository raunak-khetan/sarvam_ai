"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import PageLoading from "@/components/PageLoading";
import DailyStoryBoard from "./daily-story-board";
import {
  getLearnerProfileSnapshot,
  getServerLearnerProfileSnapshot,
  parseLearnerProfile,
  subscribeToLearnerProfile,
} from "@/lib/learner";
import type { Story } from "@/lib/types";
import { getLearningLanguage } from "@/lib/languages";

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
    startStory: "Read today’s story",
    storyLabel: (order: number) => `Story ${String(order).padStart(2, "0")}`,
  },
  hi: {
    back: "अपनी यात्रा पर वापस",
    startStory: "आज की कहानी पढ़ो",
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
  const [localizedStory, setLocalizedStory] = useState<{ language: string; title: string; description: string; intro: string } | null>(null);
  const [localizedError, setLocalizedError] = useState<{ language: string; message: string } | null>(null);
  const learningLanguageCode = profile?.learningLanguage;
  const supportLanguageCode = profile?.supportLanguage;

  useEffect(() => {
    if (!profile) {
      router.replace(`/auth?next=${encodeURIComponent(`/story/${story.id}`)}`);
    }
  }, [profile, router, story.id]);

  useEffect(() => {
    if (!profile || profile.learningLanguage !== "gu-IN") return;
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

  useEffect(() => {
    if (!learningLanguageCode || learningLanguageCode === "gu-IN" || !supportLanguageCode) return;
    let active = true;
    fetch("/api/story-language", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ storyId: story.id, learningLanguage: learningLanguageCode, supportLanguage: supportLanguageCode, metadataOnly: true }),
    })
      .then(async (response) => {
        const data: unknown = await response.json().catch(() => null);
        if (!response.ok || !data || typeof data !== "object" || !("title" in data) || !("description" in data) || !("intro" in data)) {
          throw new Error("We could not prepare this story in your selected language yet.");
        }
        return data as { title: string; description: string; intro: string };
      })
      .then((data) => { if (active) { setLocalizedStory({ ...data, language: learningLanguageCode }); setLocalizedError(null); } })
      .catch(() => { if (active) setLocalizedError({ language: learningLanguageCode, message: "This story could not be prepared in your selected language. Please return and try again." }); });
    return () => { active = false; };
  }, [learningLanguageCode, supportLanguageCode, story.id]);

  if (!profile) {
    return <PageLoading message="Getting your story ready…" />;
  }

  const targetStory = localizedStory?.language === profile.learningLanguage ? localizedStory : null;
  if (profile.learningLanguage !== "gu-IN" && !targetStory) {
    const error = localizedError?.language === profile.learningLanguage ? localizedError.message : null;
    return <PageLoading message={error || `Preparing this story in ${getLearningLanguage(profile.learningLanguage)?.name}…`} />;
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
          <h1 id="story-intro-title" lang={profile.learningLanguage}>{targetStory?.title ?? story.title[language]}</h1>
          <p className="story-intro-description" lang={profile.learningLanguage}>{targetStory?.description ?? story.description[language]}</p>
          <div className="story-intro-guide">
            <span className="guide-sparkle" aria-hidden="true">✳</span>
            <p lang={targetStory ? profile.learningLanguage : language}>{targetStory?.intro ?? tutorSupport ?? story.intro.support[language]}</p>
          </div>
          <div className="story-intro-actions">
            <a className="button app-primary-button story-intro-return" href="#daily-story-heading">
              {text.startStory} <span aria-hidden="true">→</span>
            </a>
            <Link className="story-intro-back" href="/journey">{text.back}</Link>
          </div>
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
