"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore, type FormEvent } from "react";
import {
  getLearnerProfileSnapshot,
  getServerLearnerProfileSnapshot,
  parseLearnerProfile,
  saveLearnerProfile,
  subscribeToLearnerProfile,
} from "@/lib/learner";
import type { LearnerLevel, SupportLanguage } from "@/lib/types";
import { getLearningLanguage, learningLanguages, type LearningLanguage } from "@/lib/languages";
import { getProgressSnapshot, parseProgress, hydrateProgress } from "@/lib/progress";
import PageLoading from "@/components/PageLoading";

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
  const [learningLanguageDraft, setLearningLanguageDraft] = useState<LearningLanguage | null>(null);
  const [levelDraft, setLevelDraft] = useState<LearnerLevel | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [accountChecked, setAccountChecked] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const nickname = nicknameDraft ?? savedProfile?.nickname ?? "";
  const supportLanguage = supportLanguageDraft ?? savedProfile?.supportLanguage ?? "en";
  const learningLanguage = learningLanguageDraft ?? savedProfile?.learningLanguage ?? "gu-IN";
  const level = levelDraft ?? savedProfile?.level ?? "beginner";

  useEffect(() => {
    let active = true;
    fetch("/api/account/bootstrap", { cache: "no-store" })
      .then(async (response) => ({ response, data: await response.json().catch(() => null) as unknown }))
      .then(({ response, data }) => {
        if (!active) return;
        if (response.status === 401) {
          router.replace("/auth?next=/journey");
          return;
        }
        if (!response.ok) {
          setError("Account storage is not connected yet. Open sign in to see the setup details.");
          setAccountChecked(true);
          return;
        }
        const editing = new URLSearchParams(window.location.search).get("edit") === "1";
        if (data && typeof data === "object" && "profile" in data && data.profile && !editing) {
          router.replace("/journey");
          return;
        }
        setEditingProfile(Boolean(data && typeof data === "object" && "profile" in data && data.profile && editing));
        setAccountChecked(true);
      })
      .catch(() => {
        if (active) {
          setError("We couldn’t check your account. Please check your connection and try again.");
          setAccountChecked(true);
        }
      });
    return () => { active = false; };
  }, [router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSaving(true);

    try {
      const nextProfile = {
        nickname: nickname.trim() || undefined,
        learningLanguage,
        supportLanguage,
        level,
      };
      const profileResponse = await fetch("/api/account/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nextProfile),
      });
      const profileResult: unknown = await profileResponse.json().catch(() => null);
      if (!profileResponse.ok) throw new Error(profileResult && typeof profileResult === "object" && "error" in profileResult && typeof profileResult.error === "string" ? profileResult.error : "Your profile could not be saved. Please try again.");
      const localProgress = parseProgress(getProgressSnapshot());
      const progressResponse = await fetch("/api/account/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ progress: localProgress }),
      });
      if (!progressResponse.ok) throw new Error("Your learning profile saved, but progress did not. Please try once more.");
      saveLearnerProfile(nextProfile);
      hydrateProgress(JSON.stringify(localProgress));
      const bootstrap = await fetch("/api/account/bootstrap", { cache: "no-store" });
      const account: unknown = await bootstrap.json().catch(() => null);
      if (bootstrap.ok && account && typeof account === "object" && "userId" in account && typeof account.userId === "string") {
        window.localStorage.setItem("apni-boli:account-owner", account.userId);
      }
      const requestedNext = new URLSearchParams(window.location.search).get("next");
      router.push(requestedNext === "/practice" ? "/practice" : "/journey");
    } catch {
      setError("We couldn’t save your profile yet. Please check your connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  if (!accountChecked) return <PageLoading message="Opening your learner profile…" />;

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
          <p className="eyebrow">{editingProfile ? "Your learner profile" : "Create your learning profile"}</p>
          <h1 id="onboarding-title">{editingProfile ? <>Your journey,<br />your way.</> : <>Make this journey<br />your own.</>}</h1>
          <p>
            Tell Dadi which language you want to learn and how you like to learn. Your stories,
            speaking levels, and personal phrase practice will follow your choices.
          </p>
          <div className="onboarding-guide">
            <span className="guide-sparkle" aria-hidden="true">✳</span>
            <span>Dadi will be right here when you’re ready.</span>
          </div>
        </div>

        <form className="onboarding-form" onSubmit={handleSubmit}>
          <fieldset className="choice-fieldset">
            <legend className="field-label">Which language do you want to learn?</legend>
            <div className="choice-grid language-choice-grid">
              {learningLanguages.map((item) => (
                <label key={item.code} className={`choice-card language-choice-card ${learningLanguage === item.code ? "choice-card--selected" : ""}`}>
                  <input
                    type="radio"
                    name="learningLanguage"
                    value={item.code}
                    checked={learningLanguage === item.code}
                    onChange={() => setLearningLanguageDraft(getLearningLanguage(item.code)?.code ?? "gu-IN")}
                  />
                  <span className="choice-indicator" aria-hidden="true" />
                  <span className="choice-title">{item.nativeName}</span>
                  <span className="choice-description">{item.name}</span>
                </label>
              ))}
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
                <span className="choice-description">Story context and gentle guidance in English</span>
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
                <span className="choice-description">हिन्दी में कहानी और मदद</span>
              </label>
            </div>
          </fieldset>

          <fieldset className="choice-fieldset">
            <legend className="field-label">Where are you starting with {getLearningLanguage(learningLanguage)?.name}?</legend>
            <div className="choice-grid">
              <label className={`choice-card ${level === "beginner" ? "choice-card--selected" : ""}`}>
                <input type="radio" name="level" value="beginner" checked={level === "beginner"} onChange={() => setLevelDraft("beginner")} />
                <span className="choice-indicator" aria-hidden="true" />
                <span className="choice-title">I’m a beginner</span>
                <span className="choice-description">I know a few words or I’m starting fresh.</span>
              </label>
              <label className={`choice-card ${level === "understands" ? "choice-card--selected" : ""}`}>
                <input type="radio" name="level" value="understands" checked={level === "understands"} onChange={() => setLevelDraft("understands")} />
                <span className="choice-indicator" aria-hidden="true" />
                <span className="choice-title">I understand some</span>
                <span className="choice-description">I want to feel more confident speaking.</span>
              </label>
            </div>
          </fieldset>

          {error && <p className="form-error" role="alert">{error}</p>}

          <button className="button app-primary-button" type="submit" disabled={saving}>
            {saving ? "Saving your profile…" : editingProfile ? "Save profile changes" : "Save profile and begin"} <span aria-hidden="true">→</span>
          </button>
          <p className="privacy-note">No full name or personal details needed. Your learning choices and progress are saved to your account.</p>
        </form>
      </section>
    </main>
  );
}
