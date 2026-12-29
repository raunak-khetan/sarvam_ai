"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import AudioButton from "@/components/AudioButton";
import FeedbackPanel from "@/components/FeedbackPanel";
import MicButton from "@/components/MicButton";
import PageLoading from "@/components/PageLoading";
import { localizedAudioFileName } from "@/lib/content";
import { useLocalizedStory } from "@/lib/useLocalizedStory";
import {
  getLearnerProfileSnapshot,
  getServerLearnerProfileSnapshot,
  parseLearnerProfile,
  subscribeToLearnerProfile,
} from "@/lib/learner";
import {
  challengeKey,
  completeStoryIfReady,
  getProgressSnapshot,
  getServerProgressSnapshot,
  parseProgress,
  recordChallengeAttempt,
  saveProgress,
  subscribeToProgress,
} from "@/lib/progress";
import { useRecorder } from "@/lib/useRecorder";
import type { EvalResult, Story, SupportLanguage } from "@/lib/types";

type SpeakChallengeProps = {
  story: Story;
};

type MicPhase = "idle" | "recording" | "uploading" | "transcribing" | "error";
type EvalState = "idle" | "evaluating" | "success" | "retry" | "needs_help";

const copy = {
  en: {
    backWords: "Back to words",
    challengeOf: (current: number, total: number) => `Challenge ${current} of ${total}`,
    title: "Speak to unlock",
    showWords: "Show the words",
    hideWords: "Hide the words",
    hiddenNote: "Listen to Dadi first, or tap 'Show the words' if you want a peek.",
    hearPrompt: "Hear Dadi ask",
    gettingVoice: "Getting Dadi's voice",
    playing: "Playing",
    voiceError: "Dadi's voice did not play. Try again.",
    tap: "Tap to answer",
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
    demoBody: "No mic or quiet room? Test this challenge with a sample spoken answer.",
    demoButton: "Use sample Gujarati answer",
  },
  hi: {
    backWords: "शब्दों पर वापस",
    challengeOf: (current: number, total: number) => `चुनौती ${current} / ${total}`,
    title: "बोलकर अनलॉक करें",
    showWords: "शब्द दिखाओ",
    hideWords: "शब्द छुपाओ",
    hiddenNote: "पहले दादी को सुनो, या देखने के लिए 'शब्द दिखाओ' दबाओ।",
    hearPrompt: "दादी का सवाल सुनो",
    gettingVoice: "दादी की आवाज़ आ रही है",
    playing: "चल रहा है",
    voiceError: "दादी की आवाज़ नहीं चली। फिर से कोशिश करो।",
    tap: "जवाब बोलने के लिए दबाओ",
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
    demoBody: "माइक उपलब्ध नहीं है? नमूना गुजराती जवाब के साथ इस चुनौती को आज़माओ।",
    demoButton: "नमूना गुजराती जवाब आज़माओ",
  },
} as const;

export default function SpeakChallenge({ story }: SpeakChallengeProps) {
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

  const [index, setIndex] = useState(0);
  const [textChoice, setTextChoice] = useState<boolean | null>(null);
  const [micPhase, setMicPhase] = useState<MicPhase>("idle");
  const [evalState, setEvalState] = useState<EvalState>("idle");
  const [evaluation, setEvaluation] = useState<EvalResult | null>(null);
  const [notice, setNotice] = useState("");

  const language: SupportLanguage = profile?.supportLanguage ?? "en";
  const learningLanguage = profile?.learningLanguage ?? "gu-IN";
  const localized = useLocalizedStory(story, learningLanguage, language);
  const challenges = localized.story?.challenges ?? story.challenges;
  const challenge = challenges[index];
  const text = copy[language];
  const isBeginner = profile?.level === "beginner";
  const textVisible = textChoice === null ? isBeginner : textChoice;

  useEffect(() => {
    if (!profile) {
      router.replace("/onboarding");
      return;
    }
    if (challenges.length === 0) {
      router.replace(`/story/${story.id}`);
    }
  }, [challenges.length, profile, router, story.id]);

  const submitTranscript = useCallback(
    async (transcript: string) => {
      if (!challenge) return;
      setEvalState("evaluating");
      const currentAttempt = progress.attempts[challengeKey(story.id, challenge.id)] ?? 0;

      const evalRes = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storyId: story.id,
          challengeId: challenge.id,
          transcript,
          supportLanguage: language,
          learningLanguage,
          attempt: currentAttempt,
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
          hint: challenge.hint[language],
        });
        return;
      }

      const resultData = evalJson as EvalResult;
      setEvaluation(resultData);

      if (resultData.result === "pass") {
        const updated = completeStoryIfReady(
          recordChallengeAttempt(progress, story.id, challenge.id, true),
          story,
        );
        saveProgress(updated);
        setEvalState("success");
      } else {
        const updated = recordChallengeAttempt(progress, story.id, challenge.id, false);
        saveProgress(updated);
        setEvalState(resultData.result === "needs_help" ? "needs_help" : "retry");
      }
    },
    [challenge, language, learningLanguage, progress, story, text.speechError],
  );

  const handleClip = useCallback(
    async (blob: Blob | null) => {
      if (!challenge) return;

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
    },
    [challenge, learningLanguage, submitTranscript, text.quiet, text.speechError],
  );

  const recorder = useRecorder(handleClip);

  if (!profile || !challenge || !localized.story) {
    return (
      <PageLoading message={localized.error || "Getting your challenge ready…"} />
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

  function handleContinue() {
    stopPlayback();
    if (index < challenges.length - 1) {
      setIndex(index + 1);
      setEvaluation(null);
      setEvalState("idle");
      setNotice("");
      setMicPhase("idle");
      setTextChoice(null);
      return;
    }
    router.push(`/story/${story.id}/complete`);
  }

  const promptContentId = `${story.id}:${challenge.id}`;
  const targetPhraseId = challenge.targetPhraseIds[0];
  const replayContentId = targetPhraseId ? `${story.id}:${targetPhraseId}` : undefined;
  const replayFileName = replayContentId ? localizedAudioFileName(replayContentId, learningLanguage) : undefined;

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

  return (
    <main className="learn-shell">
      <header className="app-header">
        <Link className="wordmark app-wordmark" href="/" aria-label="Apni Boli home">
          <span className="wordmark-mark" aria-hidden="true">✳</span>
          <span>apni boli</span>
        </Link>
        <Link className="settings-link" href={`/story/${story.id}/learn`}>
          {text.backWords}
        </Link>
      </header>

      <div className="learn-main">
        <p className="learn-progress">{text.challengeOf(index + 1, challenges.length)}</p>
        <ol className="learn-dots" aria-label={text.challengeOf(index + 1, challenges.length)}>
          {challenges.map((item, itemIndex) => (
            <li key={item.id}>
              <span
                className={`learn-dot ${itemIndex === index ? "learn-dot--current" : ""}`}
                aria-current={itemIndex === index ? "step" : undefined}
              />
            </li>
          ))}
        </ol>

        <section className="learn-card" aria-labelledby="speak-heading">
          <div className="learn-dadi">
            <Image src="/ai%20dadi.png" alt="" width={96} height={96} />
            <div>
              <p className="eyebrow">{story.title[language]}</p>
              <h1 id="speak-heading">{text.title}</h1>
            </div>
          </div>

          {story.id === "uttarayan" && index === 0 && (
            <div className="speak-visual">
              <Image src="/kite.png" alt="A colorful kite" width={160} height={160} />
            </div>
          )}

          <p className="learn-help">{challenge.promptSupport[language]}</p>

          {!isBeginner && (
            <button
              type="button"
              className="learn-reveal"
              aria-expanded={textVisible}
              onClick={() => setTextChoice(!textVisible)}
            >
              {textVisible ? text.hideWords : text.showWords}
            </button>
          )}

          {textVisible ? (
            <div className="speak-prompt-box">
              <p className="gujarati-sentence" lang={learningLanguage}>
                {challenge.promptGujarati}
              </p>
            </div>
          ) : (
            <p className="learn-hidden-note">{text.hiddenNote}</p>
          )}

          <div className="learn-audio-row">
            <AudioButton
              contentId={promptContentId}
              fileName={localizedAudioFileName(promptContentId, learningLanguage)}
              label={text.hearPrompt}
              busyLabel={text.gettingVoice}
              playingLabel={text.playing}
              errorLabel={text.voiceError}
              learningLanguage={learningLanguage}
            />
          </div>

          <div className="learn-speak">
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
            replayContentId={replayContentId}
            replayFileName={replayFileName}
            isLastChallenge={index === challenges.length - 1}
            onContinue={handleContinue}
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
              onClick={() => void submitTranscript(challenge.acceptedAnswers[0] ?? "")}
            >
              {text.demoButton}
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
