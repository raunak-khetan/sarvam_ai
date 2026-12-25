"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { uttarayanStory } from "@/lib/content";
import {
  getLearnerProfileSnapshot,
  getServerLearnerProfileSnapshot,
  parseLearnerProfile,
  subscribeToLearnerProfile,
} from "@/lib/learner";

const stories = [
  {
    id: uttarayanStory.id,
    number: "01",
    title: uttarayanStory.title.en,
    subtitle: "Let’s fly a kite",
    description: uttarayanStory.description.en,
    label: "Kite festival",
    art: "story-art--kite",
    image: "/kite.png",
    available: true,
  },
  {
    id: "family-dinner",
    number: "02",
    title: "Family dinner",
    subtitle: "Around the table",
    description: "Find the words to ask, share, and join in around the dinner table.",
    label: "At home",
    art: "story-art--dinner",
    image: "/dish.png",
    available: false,
  },
  {
    id: "visiting-dadi",
    number: "03",
    title: "Visiting Dadi",
    subtitle: "A visit with family",
    description: "Practice the little conversations that help family feel closer.",
    label: "With family",
    art: "story-art--visit",
    image: "/gate.png",
    available: false,
  },
];

export default function JourneyPage() {
  const router = useRouter();
  const savedProfileData = useSyncExternalStore(
    subscribeToLearnerProfile,
    getLearnerProfileSnapshot,
    getServerLearnerProfileSnapshot,
  );
  const profile = parseLearnerProfile(savedProfileData);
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

      <section className="progress-overview" aria-label="Your learning progress">
        <div className="progress-heading">
          <div>
            <p className="eyebrow">Little steps add up</p>
            <h2>Your learning path</h2>
          </div>
          <span className="progress-count">0 of 3 stories completed</span>
        </div>
        <div className="progress-track" aria-label="0 percent complete">
          <span />
        </div>
        <div className="progress-stats">
          <div><strong>0</strong><span>Stories completed</span></div>
          <div><strong>0</strong><span>Phrases practiced</span></div>
          <div><strong>1</strong><span>Story ready for you</span></div>
        </div>
      </section>

      <section className="journey-stories" aria-labelledby="stories-title">
        <div className="progress-heading">
          <div>
            <p className="eyebrow">Stories from our roots</p>
            <h2 id="stories-title">Choose your next little adventure.</h2>
          </div>
          <span className="journey-language-pill"><span aria-hidden="true">✳</span> First language: Gujarati</span>
        </div>
        <div className="journey-story-grid">
          {stories.map((story) => (
            <article
              className={`journey-story-card ${story.available ? "journey-story-card--available" : "journey-story-card--locked"}`}
              key={story.number}
            >
              <div className={`story-art ${story.art}`}>
                <Image
                  className="story-illustration"
                  src={story.image}
                  alt=""
                  width={1024}
                  height={1024}
                  aria-hidden="true"
                />
                <span className="story-art-number" aria-hidden="true">{story.number}</span>
                {!story.available && <span className="locked-icon" aria-hidden="true">⌑</span>}
              </div>
              <div className="journey-story-copy">
                <div className="journey-story-meta">
                  <span className="story-label">{story.label}</span>
                  {story.available ? (
                    <span className="available-badge">Ready</span>
                  ) : (
                    <span className="locked-badge">Locked</span>
                  )}
                </div>
                <h3>{story.title}</h3>
                <p className="story-subtitle">{story.subtitle}</p>
                <p>{story.description}</p>
                {story.available ? (
                  <Link className="first-story-note" href={`/story/${story.id}`}>
                    <span aria-hidden="true">✦</span>
                    Open your first story <span className="story-link-arrow" aria-hidden="true">→</span>
                  </Link>
                ) : (
                  <p className="unlock-note">Complete the story before this one to unlock it.</p>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      <footer className="journey-footer">
        <span>One phrase at a time, closer to home.</span>
        <Link href="/">Back to Apni Boli</Link>
      </footer>
    </main>
  );
}
