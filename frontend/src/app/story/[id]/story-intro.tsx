"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import {
  getLearnerProfileSnapshot,
  getServerLearnerProfileSnapshot,
  parseLearnerProfile,
  subscribeToLearnerProfile,
} from "@/lib/learner";
import type { Story } from "@/lib/types";

type StoryIntroProps = {
  story: Story;
};

export default function StoryIntro({ story }: StoryIntroProps) {
  const router = useRouter();
  const savedProfileData = useSyncExternalStore(
    subscribeToLearnerProfile,
    getLearnerProfileSnapshot,
    getServerLearnerProfileSnapshot,
  );
  const profile = parseLearnerProfile(savedProfileData);

  useEffect(() => {
    if (!profile) router.replace("/onboarding");
  }, [profile, router]);

  if (!profile) {
    return <main className="app-shell app-loading" aria-live="polite">Getting your story ready…</main>;
  }

  const language = profile.supportLanguage;

  return (
    <main className="story-intro-shell">
      <header className="app-header">
        <Link className="wordmark app-wordmark" href="/" aria-label="Apni Boli home">
          <span className="wordmark-mark" aria-hidden="true">✳</span>
          <span>apni boli</span>
        </Link>
        <Link className="settings-link" href="/journey">Back to your journey</Link>
      </header>

      <section className="story-intro-layout" aria-labelledby="story-intro-title">
        <div className="story-intro-art">
          <div className="story-intro-kite">
            <Image src="/kite.png" alt="A colorful kite for the Uttarayan festival" width={1024} height={1024} priority />
          </div>
          <div className="story-intro-dadi">
            <Image src="/ai%20dadi.png" alt="Dadi, your learning guide" width={1536} height={1536} priority />
          </div>
        </div>

        <div className="story-intro-copy">
          <p className="eyebrow">Story {String(story.order).padStart(2, "0")} · Kite festival</p>
          <h1 id="story-intro-title">{story.title[language]}</h1>
          <p className="story-intro-description">{story.description[language]}</p>
          <div className="story-intro-guide">
            <span className="guide-sparkle" aria-hidden="true">✳</span>
            <p>{story.intro.support[language]}</p>
          </div>
          {!story.reviewed && (
            <p className="story-review-note" role="status">
              Gujarati lesson phrases are being prepared for fluent-speaker review. No unreviewed
              Gujarati teaching content is shown here.
            </p>
          )}
          <Link className="button app-primary-button story-intro-return" href="/journey">
            Back to my journey <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
