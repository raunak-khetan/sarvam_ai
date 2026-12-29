"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import AudioButton from "@/components/AudioButton";
import FeedbackPanel from "@/components/FeedbackPanel";
import MicButton from "@/components/MicButton";
import PageLoading from "@/components/PageLoading";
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
  recordLevelPassed,
  saveProgress,
  subscribeToProgress,
} from "@/lib/progress";
import { useRecorder } from "@/lib/useRecorder";
import type { EvalResult, LevelItem, SupportLanguage } from "@/lib/types";
import { getLearningLanguage } from "@/lib/languages";
import { localizedAudioFileName } from "@/lib/content";

type LevelPlayerProps = {
  levelItem: LevelItem;
  totalLevels: number;
};

type MicPhase = "idle" | "recording" | "uploading" | "transcribing" | "error";
type EvalState = "idle" | "evaluating" | "success" | "retry" | "needs_help";

const copy = {
  en: {
    backMap: "All 50 levels",
    levelOf: (num: number, total: number) => `Level ${num} of ${total}`,
    means: "This means",
    hearSentence: "Hear Dadi say it",
    gettingVoice: "Getting Dadi's voice",
    playing: "Playing",
    voiceError: "Dadi's voice did not play. Try again.",
    yourTurn: "Speak to clear this level",
    tap: "Tap to speak",
    stop: "Tap to stop",
    sending: "Sending your voice",
    writing: "Listening to your words",
    trySpeak: "Try speaking again",
    quiet: "I couldn't hear that. Come a little closer and try again.",
    speechError: "Dadi could not hear that try. Press the microphone and speak again.",
    deniedTitle: "The microphone is off",
    deniedBody: "Allow the microphone from the lock icon in the address bar, then press Try again.",
    tryMic: "Try the microphone again",
    unsupported: "This browser cannot use the microphone.",
    micError: "The microphone did not start. Press Try again.",
    listening: (seconds: number) => `Listening. ${seconds} seconds left. Tap to stop.`,
    demoTitle: "Demo mode",
    demoBody: "No mic handy? Test clearing this level with a sample answer.",
    demoButton: "Use a sample answer",
    review: "A Gujarati speaker is still reviewing these draft levels.",
    languageUnavailable: (languageName: string) => `We couldn't prepare this level in ${languageName} yet.`,
    retryLanguage: "Try again",
  },
  hi: {
    backMap: "सभी 50 लेवल",
    levelOf: (num: number, total: number) => `लेवल ${num} / ${total}`,
    means: "इसका मतलब",
    hearSentence: "दादी से सुनो",
    gettingVoice: "दादी की आवाज़ आ रही है",
    playing: "चल रहा है",
    voiceError: "दादी की आवाज़ नहीं चली। फिर से कोशिश करो।",
    yourTurn: "यह लेवल पार करने के लिए बोलो",
    tap: "बोलने के लिए दबाओ",
    stop: "रोकने के लिए दबाओ",
    sending: "आवाज़ जा रही है",
    writing: "तुम्हारे शब्द सुन रहे हैं",
    trySpeak: "फिर से बोलो",
    quiet: "सुनाई नहीं दिया। माइक के पास आकर फिर से बोलो।",
    speechError: "इस बार सुन नहीं पाए। माइक दबाकर फिर बोलो।",
    deniedTitle: "माइक्रोफ़ोन बंद है",
    deniedBody: "पता पट्टी के लॉक आइकन से माइक्रोफ़ोन की अनुमति दो, फिर फिर से कोशिश करो।",
    tryMic: "माइक फिर आज़माओ",
    unsupported: "यह ब्राउज़र माइक नहीं चला सकता।",
    micError: "माइक शुरू नहीं हुआ। फिर से कोशिश करो।",
    listening: (seconds: number) => `सुन रहे हैं। ${seconds} सेकंड बाकी। रोकने के लिए दबाओ।`,
    demoTitle: "डेमो मोड",
    demoBody: "माइक नहीं है? नमूना जवाब से यह लेवल आज़माओ।",
    demoButton: "नमूना जवाब आज़माओ",
    review: "ये ड्राफ्ट लेवल अभी एक गुजराती जानने वाले व्यक्ति जाँच रहे हैं।",
    languageUnavailable: (languageName: string) => `यह लेवल अभी ${languageName} में तैयार नहीं हो पाया।`,
    retryLanguage: "फिर कोशिश करो",
  },
} as const;

export default function LevelPlayer({ levelItem, totalLevels }: LevelPlayerProps) {
  const router = useRouter();
  const savedProfile = useSyncExternalStore(
    subscribeToLearnerProfile,
    getLearnerProfileSnapshot,
    getServerLearnerProfileSnapshot,
  );
  const savedProgress = useSyncExternalStore(
    subscribeToProgress,
    getProgressSnapshot,
    getServerProgressSnapshot,
  );

  const profile = parseLearnerProfile(savedProfile);
  const progress = parseProgress(savedProgress);
  const unlocked = isLevelUnlocked(levelItem.level, progress);

  const [micPhase, setMicPhase] = useState<MicPhase>("idle");
  const [evalState, setEvalState] = useState<EvalState>("idle");
  const [evaluation, setEvaluation] = useState<EvalResult | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [notice, setNotice] = useState("");
  const [localizedPhrase, setLocalizedPhrase] = useState<string>(levelItem.gujarati);
  const [localizedAnswers, setLocalizedAnswers] = useState<string[]>(levelItem.acceptedAnswers);
  const [localizedLanguage, setLocalizedLanguage] = useState<string | null>(null);
  const [languageError, setLanguageError] = useState("");
  const [languageRetry, setLanguageRetry] = useState(0);

  const language: SupportLanguage = profile?.supportLanguage ?? "en";
  const text = copy[language];
  const hasProfile = profile !== null;
  const learningLanguage = profile?.learningLanguage ?? "gu-IN";
  const languageInfo = getLearningLanguage(learningLanguage);
  const phrase = learningLanguage === "gu-IN" ? levelItem.gujarati : localizedPhrase;
  const answers = learningLanguage === "gu-IN" ? levelItem.acceptedAnswers : localizedAnswers;
  const languageLoading = learningLanguage !== "gu-IN" && localizedLanguage !== learningLanguage && !languageError;
  const audioFileName = localizedAudioFileName(levelItem.id, learningLanguage);

  useEffect(() => {
    if (!hasProfile) return;
    let active = true;
    if (learningLanguage === "gu-IN") return;
    fetch("/api/level-language", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ levelNumber: levelItem.level, learningLanguage }),
    })
      .then(async (response) => {
        const data: unknown = await response.json().catch(() => null);
        if (!response.ok || !data || typeof data !== "object" || !("phrase" in data) || typeof data.phrase !== "string" || !("acceptedAnswers" in data) || !Array.isArray(data.acceptedAnswers)) {
          const message = data && typeof data === "object" && "error" in data && typeof data.error === "string"
            ? data.error
            : text.speechError;
          throw new Error(message);
        }
        return data as { phrase: string; acceptedAnswers: string[] };
      })
      .then((data) => {
        if (!active) return;
        setLocalizedPhrase(data.phrase);
        setLocalizedAnswers(data.acceptedAnswers);
        setLocalizedLanguage(learningLanguage);
      })
      .catch((caught: unknown) => {
        if (active) setLanguageError(caught instanceof Error ? caught.message : "We could not prepare this level in your selected language yet. Please try again.");
      })
    return () => {
      active = false;
    };
  }, [hasProfile, languageRetry, learningLanguage, levelItem.level, text.speechError]);

  useEffect(() => {
    if (!profile) {
      router.replace(`/auth?next=${encodeURIComponent(`/levels/${levelItem.level}`)}`);
      return;
    }
    if (!unlocked) {
      router.replace("/levels");
    }
  }, [levelItem.level, profile, router, unlocked]);

  async function submitTranscript(transcript: string) {
    setEvalState("evaluating");

    const evalRes = await fetch("/api/evaluate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        levelNumber: levelItem.level,
        transcript,
        supportLanguage: language,
        learningLanguage,
        attempt,
      }),
    });

    const evalJson: unknown = await evalRes.json().catch(() => null);
    if (!evalRes.ok || !evalJson || typeof evalJson !== "object" || !("result" in evalJson)) {
      setEvalState("retry");
      setEvaluation({
        result: "retry",
        transcript,
        feedbackGujarati: "ફરી પ્રયાસ કરો",
        feedbackSupport: text.speechError,
        hint: levelItem.hint[language],
      });
      return;
    }

    const resultData = evalJson as EvalResult;
    setEvaluation(resultData);

    if (resultData.result === "pass") {
      const updated = recordLevelPassed(progress, levelItem.level);
      saveProgress(updated);
      setEvalState("success");
    } else {
      setAttempt((prev) => prev + 1);
      setEvalState(resultData.result === "needs_help" ? "needs_help" : "retry");
    }
  }

  async function handleClip(blob: Blob | null) {
    if (!blob) {
      setMicPhase("idle");
      setNotice(text.quiet);
      return;
    }

    setNotice("");
    setEvaluation(null);
    setEvalState("idle");
    setMicPhase("uploading");
    const showWriting = window.setTimeout(() => setMicPhase("transcribing"), 600);

    try {
      const form = new FormData();
      const mimeType = blob.type || "audio/webm";
      const extension = mimeType.includes("mp4") ? "mp4" : "webm";
      form.append("audio", new File([blob], `speech.${extension}`, { type: mimeType }));
      form.append("learningLanguage", learningLanguage);

      const sttRes = await fetch("/api/stt", { method: "POST", body: form });
      const sttJson: unknown = await sttRes.json().catch(() => null);
      window.clearTimeout(showWriting);

      if (!sttRes.ok) {
        const message =
          sttJson && typeof sttJson === "object" && "error" in sttJson && typeof sttJson.error === "string"
            ? sttJson.error
            : text.speechError;
        setMicPhase("error");
        setNotice(message);
        return;
      }

      const transcript =
        sttJson && typeof sttJson === "object" && "transcript" in sttJson && typeof sttJson.transcript === "string"
          ? sttJson.transcript.trim()
          : "";

      setMicPhase("idle");

      if (!transcript) {
        setNotice(text.quiet);
        return;
      }

      await submitTranscript(transcript);
    } catch {
      window.clearTimeout(showWriting);
      setMicPhase("error");
      setNotice(text.speechError);
    }
  }

  const recorder = useRecorder(handleClip);

  if (languageError && profile && unlocked) {
    return (
      <main className="learn-shell">
        <header className="app-header">
          <Link className="wordmark app-wordmark" href="/" aria-label="Apni Boli home">
            <span className="wordmark-mark" aria-hidden="true">✳</span><span>apni boli</span>
          </Link>
          <Link className="settings-link" href="/levels">{text.backMap}</Link>
        </header>
        <div className="learn-main">
          <section className="learn-card level-language-error" role="alert">
            <p className="eyebrow">{text.levelOf(levelItem.level, totalLevels)}</p>
            <h1>{text.languageUnavailable(languageInfo?.name ?? "language")}</h1>
            <p>{languageError}</p>
            <button className="button app-primary-button" type="button" onClick={() => { setLanguageError(""); setLanguageRetry((retry) => retry + 1); }}>
              {text.retryLanguage} <span aria-hidden="true">↻</span>
            </button>
          </section>
        </div>
      </main>
    );
  }

  if (!profile || !unlocked || languageLoading) {
    return (
      <PageLoading message={languageError || `Opening Level ${levelItem.level}…`} />
    );
  }

  function stopPlayback() {
    window.dispatchEvent(new Event("apni-boli:stop-audio"));
  }

  async function onMicPress() {
    if (micPhase === "uploading" || micPhase === "transcribing" || evalState === "evaluating") return;
    if (recorder.status === "recording" || micPhase === "recording") {
      recorder.stop();
      return;
    }

    stopPlayback();
    setNotice("");
    setEvaluation(null);
    setEvalState("idle");
    const started = await recorder.start();
    if (started === "started") {
      setMicPhase("recording");
      return;
    }
    setMicPhase("idle");
  }

  const micLabel =
    micPhase === "recording"
      ? text.stop
      : micPhase === "uploading"
        ? text.sending
        : micPhase === "transcribing"
          ? text.writing
          : micPhase === "error"
            ? text.trySpeak
            : text.tap;

  const micHelp =
    recorder.status === "denied"
      ? text.deniedBody
      : recorder.status === "unsupported"
        ? text.unsupported
        : recorder.status === "error"
          ? text.micError
          : "";

  const isLastLevel = levelItem.level >= totalLevels;

  return (
    <main className="learn-shell">
      <header className="app-header">
        <Link className="wordmark app-wordmark" href="/" aria-label="Apni Boli home">
          <span className="wordmark-mark" aria-hidden="true">✳</span>
          <span>apni boli</span>
        </Link>
        <Link className="settings-link" href="/levels">
          {text.backMap}
        </Link>
      </header>

      <div className="learn-main">
        <p className="learn-progress">{text.levelOf(levelItem.level, totalLevels)}</p>

        <section className="learn-card" aria-labelledby="level-heading">
          <div className="learn-dadi">
            <Image src="/ai%20dadi.png" alt="" width={96} height={96} />
            <div>
              <p className="eyebrow">{levelItem.chapterTitle[language]}</p>
              <h1 id="level-heading">{text.levelOf(levelItem.level, totalLevels)}</h1>
            </div>
          </div>

          <div className="learn-words" lang={learningLanguage}>
            <p className="gujarati-display">{phrase}</p>
            {learningLanguage === "gu-IN" && <p className="learn-transliteration" lang="en">{levelItem.transliteration}</p>}
            <p className="learn-meaning">
              <span>{text.means}</span>
              {levelItem.meaning[language]}
            </p>
          </div>

          <div className="learn-audio-row">
            <AudioButton
              contentId={levelItem.id}
              fileName={audioFileName}
              label={text.hearSentence}
              busyLabel={text.gettingVoice}
              playingLabel={text.playing}
              errorLabel={text.voiceError}
              learningLanguage={learningLanguage}
            />
          </div>

          <div className="learn-speak">
            <h2>{text.yourTurn}</h2>
            <MicButton
              phase={micPhase === "recording" && recorder.status !== "recording" ? "idle" : micPhase}
              label={micLabel}
              secondsLeft={recorder.secondsLeft}
              disabled={evalState === "evaluating"}
              onPress={() => void onMicPress()}
            />
            {micPhase === "recording" && <p className="learn-seconds">{text.listening(recorder.secondsLeft)}</p>}
          </div>

          {micHelp && (
            <div className="learn-callout learn-callout--help" role="status">
              <h2>
                <span aria-hidden="true">🎙️ </span>
                {recorder.status === "denied" ? text.deniedTitle : text.tryMic}
              </h2>
              <p>{micHelp}</p>
              {recorder.status !== "unsupported" && (
                <button type="button" className="button learn-secondary" onClick={() => void onMicPress()}>
                  {text.tryMic}
                </button>
              )}
            </div>
          )}

          {notice && (
            <p className="learn-callout learn-callout--retry" role="status">
              <span aria-hidden="true">💬 </span>
              {notice}
            </p>
          )}

          <FeedbackPanel
            state={evalState}
            evaluation={evaluation}
            language={language}
            replayContentId={levelItem.id}
            replayFileName={audioFileName}
            learningLanguage={learningLanguage}
            isLastChallenge={isLastLevel}
            onContinue={() => {
              stopPlayback();
              if (isLastLevel) {
                router.push("/levels");
              } else {
                router.push(`/levels/${levelItem.level + 1}`);
              }
            }}
          />

          <div className="demo-mode-box">
            <p className="demo-mode-label">
              <span aria-hidden="true">🧪 </span>
              <strong>{text.demoTitle}:</strong> {text.demoBody}
            </p>
            <button
              type="button"
              className="button learn-secondary"
              disabled={evalState === "evaluating" || micPhase === "recording"}
              onClick={() => void submitTranscript(answers[0] ?? phrase)}
            >
              {text.demoButton}
            </button>
          </div>

          {learningLanguage !== "gu-IN" && <p className="story-review-note">AI translation draft · awaiting review by a {languageInfo?.name ?? "native-language"} speaker.</p>}
          {learningLanguage === "gu-IN" && !levelItem.reviewed && <p className="story-review-note">{text.review}</p>}
        </section>
      </div>
    </main>
  );
}
