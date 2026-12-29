"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import AudioButton from "@/components/AudioButton";
import PageLoading from "@/components/PageLoading";
import { getNextStory, localizedAudioFileName } from "@/lib/content";
import { getLearningLanguage } from "@/lib/languages";
import { useLocalizedStory } from "@/lib/useLocalizedStory";
import {
  getLearnerProfileSnapshot,
  getServerLearnerProfileSnapshot,
  parseLearnerProfile,
  subscribeToLearnerProfile,
} from "@/lib/learner";
import type { Story, SupportLanguage } from "@/lib/types";

type StoryCompleteProps = {
  story: Story;
};

const copy = {
  en: {
    eyebrow: "Story complete",
    title: (name: string) => `Shabash, ${name}!`,
    subtitle: (languageName: string) => `Dadi is so proud of you. You spoke your ${languageName} phrases and unlocked the next step.`,
    learnedTitle: "Phrases you practiced",
    takeHomeTitle: "Take it home",
    takeHomeBody: "Try saying this phrase to someone in your family today:",
    hearPhrase: "Hear the phrase",
    gettingVoice: "Getting Dadi's voice",
    playing: "Playing",
    voiceError: "Dadi's voice did not play. Try again.",
    nextUnlocked: (nextTitle: string) => `${nextTitle} is now unlocked on your journey!`,
    allDone: (languageName: string) => `You completed every story in the ${languageName} journey!`,
    continueNext: (nextTitle: string) => `Continue to ${nextTitle}`,
    replay: "Replay story",
    backJourney: "Back to my journey",
  },
  hi: {
    eyebrow: "कहानी पूरी हुई",
    title: (name: string) => `शाबाश, ${name}!`,
    subtitle: (languageName: string) => `दादी को तुम पर बहुत गर्व है। तुमने ${languageName} में बोला और अगला कदम अनलॉक किया।`,
    learnedTitle: "जो शब्द तुमने सीखे",
    takeHomeTitle: "घर ले जाओ",
    takeHomeBody: "आज परिवार के किसी सदस्य से यह वाक्य बोलकर देखो:",
    hearPhrase: "वाक्य सुनो",
    gettingVoice: "दादी की आवाज़ आ रही है",
    playing: "चल रहा है",
    voiceError: "दादी की आवाज़ नहीं चली। फिर से कोशिश करो।",
    nextUnlocked: (nextTitle: string) => `${nextTitle} अब तुम्हारी यात्रा में खुल गई है!`,
    allDone: (languageName: string) => `तुमने ${languageName} यात्रा की सभी कहानियाँ पूरी कर लीं!`,
    continueNext: (nextTitle: string) => `${nextTitle} शुरू करें`,
    replay: "कहानी फिर से खेलें",
    backJourney: "मेरी यात्रा पर वापस",
  },
} as const;

export default function StoryComplete({ story }: StoryCompleteProps) {
  const router = useRouter();
  const savedProfile = useSyncExternalStore(
    subscribeToLearnerProfile,
    getLearnerProfileSnapshot,
    getServerLearnerProfileSnapshot,
  );
  const profile = parseLearnerProfile(savedProfile);
  const learningLanguage = profile?.learningLanguage ?? "gu-IN";
  const localized = useLocalizedStory(story, learningLanguage, profile?.supportLanguage ?? "en");

  useEffect(() => {
    if (!profile) router.replace("/onboarding");
  }, [profile, router]);

  if (!profile || !localized.story) {
    return (
      <PageLoading message={localized.error || "Celebrating your progress…"} />
    );
  }

  const language: SupportLanguage = profile.supportLanguage;
  const text = copy[language];
  const languageName = getLearningLanguage(learningLanguage)?.name ?? "Gujarati";
  const learnerName = profile.nickname || (language === "hi" ? "दोस्त" : "friend");
  const lessonPhrases = localized.story.phrases;
  const takeHomePhrase = lessonPhrases[lessonPhrases.length - 1];
  const takeHomeContentId = takeHomePhrase ? `${story.id}:${takeHomePhrase.id}` : "";
  const nextStory = getNextStory(story);

  return (
    <main className="learn-shell">
      <header className="app-header">
        <Link className="wordmark app-wordmark" href="/" aria-label="Apni Boli home">
          <span className="wordmark-mark" aria-hidden="true">✳</span>
          <span>apni boli</span>
        </Link>
        <Link className="settings-link" href="/journey">
          {text.backJourney}
        </Link>
      </header>

      <div className="learn-main">
        <section className="learn-card complete-card" aria-labelledby="complete-title">
          <div className="complete-hero">
            <Image src="/ai%20dadi.png" alt="Dadi celebrating with you" width={128} height={128} />
            <p className="eyebrow">{text.eyebrow}</p>
            <h1 id="complete-title">{text.title(learnerName)}</h1>
            <p className="complete-subtitle">{text.subtitle(languageName)}</p>
            <p className="complete-unlock-pill">
              <span aria-hidden="true">🔓 </span>
              {nextStory ? text.nextUnlocked(nextStory.title[language]) : text.allDone(languageName)}
            </p>
          </div>

          <div className="complete-phrases">
            <h2>{text.learnedTitle}</h2>
            <ul>
              {lessonPhrases.map((phrase) => (
                <li key={phrase.id}>
                  <strong lang={learningLanguage}>{phrase.gujarati}</strong>
                  {learningLanguage === "gu-IN" && <span>{phrase.transliteration}</span>}
                  <em>{phrase.meaning[language]}</em>
                </li>
              ))}
            </ul>
          </div>

          {takeHomePhrase && (
            <div className="complete-take-home">
              <p className="eyebrow">{text.takeHomeTitle}</p>
              <p>{text.takeHomeBody}</p>
              <p className="gujarati-sentence" lang={learningLanguage}>
                {takeHomePhrase.gujarati}
              </p>
              <p className="complete-take-home-meaning">
                {learningLanguage === "gu-IN" && `${takeHomePhrase.transliteration} · `}{takeHomePhrase.meaning[language]}
              </p>
              <AudioButton
                contentId={takeHomeContentId}
                fileName={localizedAudioFileName(takeHomeContentId, learningLanguage)}
                label={text.hearPhrase}
                busyLabel={text.gettingVoice}
                playingLabel={text.playing}
                errorLabel={text.voiceError}
                learningLanguage={profile.learningLanguage}
              />
            </div>
          )}

          <div className="learn-nav complete-actions">
            <Link className="button learn-secondary" href={`/story/${story.id}`}>
              {text.replay}
            </Link>
            {nextStory ? (
              <Link className="button app-primary-button learn-next" href={`/story/${nextStory.id}`}>
                {text.continueNext(nextStory.title[language])} <span aria-hidden="true">→</span>
              </Link>
            ) : (
              <Link className="button app-primary-button learn-next" href="/journey">
                {text.backJourney} <span aria-hidden="true">→</span>
              </Link>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
