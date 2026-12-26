"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import AudioButton from "@/components/AudioButton";
import { orderedStoryIds, speakableFileName } from "@/lib/content";
import {
  getLearnerProfileSnapshot,
  getServerLearnerProfileSnapshot,
  parseLearnerProfile,
  subscribeToLearnerProfile,
} from "@/lib/learner";
import {
  getProgressSnapshot,
  getServerProgressSnapshot,
  isStoryUnlocked,
  parseProgress,
  subscribeToProgress,
} from "@/lib/progress";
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
    backShort: "Back to my journey",
    storyLabel: (order: number) => `Story ${String(order).padStart(2, "0")}`,
    start: "Let's learn the words",
    goSpeak: "Go straight to speaking",
    hearIntro: "Hear Dadi's intro",
    gettingVoice: "Getting Dadi's voice",
    playing: "Playing",
    voiceError: "Dadi's voice did not play. Please try again.",
    reviewWithPhrases: "The words in this story are still being checked by a Gujarati speaker.",
    reviewPending:
      "Gujarati lesson phrases are being prepared for fluent-speaker review. No unreviewed Gujarati teaching content is shown here.",
  },
  hi: {
    back: "अपनी यात्रा पर वापस",
    backShort: "मेरी यात्रा पर वापस",
    storyLabel: (order: number) => `कहानी ${String(order).padStart(2, "0")}`,
    start: "चलो शब्द सीखें",
    goSpeak: "सीधे बोलने की चुनौती पर जाएँ",
    hearIntro: "दादी की बात सुनो",
    gettingVoice: "दादी की आवाज़ आ रही है",
    playing: "चल रहा है",
    voiceError: "दादी की आवाज़ नहीं चली। फिर से कोशिश करो।",
    reviewWithPhrases: "इस कहानी के शब्द अभी एक गुजराती जानने वाले व्यक्ति जाँच रहे हैं।",
    reviewPending: "इस कहानी के शब्द अभी जाँच के लिए तैयार किए जा रहे हैं।",
  },
} as const;

export default function StoryIntro({ story }: StoryIntroProps) {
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
  const unlocked = isStoryUnlocked(story.order, progress, orderedStoryIds);
  const [tutorSupport, setTutorSupport] = useState<string | null>(null);

  useEffect(() => {
    if (!profile) {
      router.replace("/onboarding");
      return;
    }
    if (!unlocked) {
      router.replace("/journey");
    }
  }, [profile, router, unlocked]);

  useEffect(() => {
    if (!profile || !unlocked) return;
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
  }, [profile, story.id, unlocked]);

  if (!profile || !unlocked) {
    return <main className="app-shell app-loading" aria-live="polite">Getting your story ready…</main>;
  }

  const language = profile.supportLanguage;
  const text = introCopy[language];
  const introContentId = `${story.id}:intro`;
  const hasIntroAudio = Boolean(story.intro.gujarati.trim());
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

      <section className="story-intro-layout" aria-labelledby="story-intro-title">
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
          {hasIntroAudio && (
            <div className="story-intro-audio">
              <AudioButton
                contentId={introContentId}
                fileName={speakableFileName(introContentId)}
                label={text.hearIntro}
                busyLabel={text.gettingVoice}
                playingLabel={text.playing}
                errorLabel={text.voiceError}
              />
            </div>
          )}
          {!story.reviewed && (
            <p className="story-review-note" role="status">
              {story.phrases.length > 0 ? text.reviewWithPhrases : text.reviewPending}
            </p>
          )}
          <div className="story-intro-actions">
            {story.phrases.length > 0 && (
              <Link className="button app-primary-button story-intro-return" href={`/story/${story.id}/learn`}>
                {text.start} <span aria-hidden="true">→</span>
              </Link>
            )}
            {profile.level === "understands" && story.challenges.length > 0 && (
              <Link className="button learn-secondary" href={`/story/${story.id}/speak`}>
                {text.goSpeak}
              </Link>
            )}
            <Link className="story-intro-back" href="/journey">
              {text.backShort}
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
