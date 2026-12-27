"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore, type FormEvent } from "react";
import {
  getLearnerProfileSnapshot,
  getServerLearnerProfileSnapshot,
  parseLearnerProfile,
  saveLearnerProfile,
  subscribeToLearnerProfile,
} from "@/lib/learner";
import type { LearnerLevel, SupportLanguage } from "@/lib/types";

export default function OnboardingPage() {
  const router = useRouter();
  const savedProfileData = useSyncExternalStore(
    subscribeToLearnerProfile,
    getLearnerProfileSnapshot,
    getServerLearnerProfileSnapshot,
  );
  const savedProfile = parseLearnerProfile(savedProfileData);
  const [nicknameDraft, setNicknameDraft] = useState<string | null>(null);
  const [supportLanguageDraft, setSupportLanguageDraft] = useState<SupportLanguage | null>(null);
  const [levelDraft, setLevelDraft] = useState<LearnerLevel | null>(null);
  const [error, setError] = useState("");
  const nickname = nicknameDraft ?? savedProfile?.nickname ?? "";
  const supportLanguage = supportLanguageDraft ?? savedProfile?.supportLanguage ?? "en";
  const level = levelDraft ?? savedProfile?.level ?? "beginner";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    try {
      saveLearnerProfile({
        nickname: nickname.trim() || undefined,
        learningLanguage: "gu",
        supportLanguage,
        level,
      });
      router.push("/journey");
    } catch {
      setError("We couldn’t save your choices in this browser. Please try again.");
    }
  }

  return (
    <main className="app-shell">
      <header className="app-header">
        <Link className="wordmark app-wordmark" href="/" aria-label="Apni Boli home">
          <span className="wordmark-mark" aria-hidden="true">✳</span>
          <span>apni boli</span>
        </Link>
        <span className="app-header-note">Find your way back to the language of home</span>
      </header>

      <section className="onboarding-layout" aria-labelledby="onboarding-title">
        <div className="onboarding-intro">
          <p className="eyebrow">Start with your roots</p>
          <h1 id="onboarding-title">Choose the language<br />you want to bring closer.</h1>
          <p>
            Learn through familiar stories, everyday phrases, and kind speaking practice.
            We’re beginning with Gujarati, with more native languages to come.
          </p>
          <div className="onboarding-guide">
            <span className="guide-sparkle" aria-hidden="true">✳</span>
            <span>Dadi will be right here when you’re ready.</span>
          </div>
        </div>

        <form className="onboarding-form" onSubmit={handleSubmit}>
          <fieldset className="choice-fieldset">
            <legend className="field-label">Which language would you like to learn?</legend>
            <div className="choice-grid language-choice-grid">
              <label className="choice-card choice-card--selected language-choice-card">
                <input type="radio" name="learningLanguage" value="gu" checked readOnly />
                <span className="choice-indicator" aria-hidden="true" />
                <span className="choice-title">ગુજરાતી <span className="language-native-name">Gujarati</span></span>
                <span className="choice-description">Available now · Stories, speaking, and family life</span>
              </label>
              <div className="choice-card language-choice-card language-choice-card--soon" aria-disabled="true">
                <span className="language-soon-icon" aria-hidden="true">＋</span>
                <span className="choice-title">More languages</span>
                <span className="choice-description">More ways to reconnect are on the way</span>
                <span className="language-coming-soon">Coming soon</span>
              </div>
            </div>
          </fieldset>

          <label className="field-label" htmlFor="nickname">
            What should your guide call you? <span>Optional</span>
          </label>
          <input
            id="nickname"
            className="text-input"
            type="text"
            autoComplete="nickname"
            maxLength={30}
            placeholder="A nickname is perfect"
            value={nickname}
            onChange={(event) => setNicknameDraft(event.target.value)}
          />

          <fieldset className="choice-fieldset">
            <legend className="field-label">Which language should we use for explanations?</legend>
            <div className="choice-grid choice-grid--two">
              <label className={`choice-card ${supportLanguage === "en" ? "choice-card--selected" : ""}`}>
                <input
                  type="radio"
                  name="supportLanguage"
                  value="en"
                  checked={supportLanguage === "en"}
                  onChange={() => setSupportLanguageDraft("en")}
                />
                <span className="choice-indicator" aria-hidden="true" />
                <span className="choice-title">English</span>
                <span className="choice-description">Explain new phrases in English</span>
              </label>
              <label className={`choice-card ${supportLanguage === "hi" ? "choice-card--selected" : ""}`}>
                <input
                  type="radio"
                  name="supportLanguage"
                  value="hi"
                  checked={supportLanguage === "hi"}
                  onChange={() => setSupportLanguageDraft("hi")}
                />
                <span className="choice-indicator" aria-hidden="true" />
                <span className="choice-title">हिन्दी</span>
                <span className="choice-description">हिन्दी में अर्थ और मदद</span>
              </label>
            </div>
          </fieldset>

          <fieldset className="choice-fieldset">
            <legend className="field-label">Where are you starting with Gujarati?</legend>
            <div className="choice-grid">
              <label className={`choice-card ${level === "beginner" ? "choice-card--selected" : ""}`}>
                <input
                  type="radio"
                  name="level"
                  value="beginner"
                  checked={level === "beginner"}
                  onChange={() => setLevelDraft("beginner")}
                />
                <span className="choice-indicator" aria-hidden="true" />
                <span className="choice-title">I’m a beginner</span>
                <span className="choice-description">I know a few words or I’m starting fresh.</span>
              </label>
              <label className={`choice-card ${level === "understands" ? "choice-card--selected" : ""}`}>
                <input
                  type="radio"
                  name="level"
                  value="understands"
                  checked={level === "understands"}
                  onChange={() => setLevelDraft("understands")}
                />
                <span className="choice-indicator" aria-hidden="true" />
                <span className="choice-title">I understand some</span>
                <span className="choice-description">I want to feel more confident speaking.</span>
              </label>
            </div>
          </fieldset>

          {error && <p className="form-error" role="alert">{error}</p>}

          <button className="button app-primary-button" type="submit">
            Continue to my journey <span aria-hidden="true">→</span>
          </button>
          <p className="privacy-note">No full name or personal details needed. These choices stay in this browser for this demo.</p>
        </form>
      </section>
    </main>
  );
}
