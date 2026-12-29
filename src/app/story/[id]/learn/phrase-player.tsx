"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import AudioButton from "@/components/AudioButton";
import FeedbackPanel from "@/components/FeedbackPanel";
import MicButton from "@/components/MicButton";
import PageLoading from "@/components/PageLoading";
import { localizedAudioFileName, phraseLessonItems } from "@/lib/content";
import { useLocalizedStory } from "@/lib/useLocalizedStory";
import { getLearningLanguage } from "@/lib/languages";
import {
  getLearnerProfileSnapshot,
  getServerLearnerProfileSnapshot,
  parseLearnerProfile,
  subscribeToLearnerProfile,
} from "@/lib/learner";
import { useRecorder } from "@/lib/useRecorder";
import type { EvalResult, Story, SupportLanguage } from "@/lib/types";

type PhrasePlayerProps = {
  story: Story;
};

type SpeechPhase = "idle" | "recording" | "uploading" | "transcribing" | "error";
type EvalState = "idle" | "evaluating" | "success" | "retry" | "needs_help";

const copy = {
  en: {
    backStory: "Back to the story",
    wordOf: (current: number, total: number) => `Sentence ${current} of ${total}`,
    beginnerHelp: "Look at the sentence, hear Dadi, then say it.",
    understandsHelp: "Listen first. Show the sentence when you want it.",
    showWords: "Show the sentence",
    hideWords: "Hide the sentence",
    hiddenNote: "The sentence is hidden. Listen, then show it if you want.",
    means: "This means",
    hearSentence: "Hear the sentence",
    gettingVoice: "Getting Dadi's voice",
    playing: "Playing",
    voiceError: "Dadi's voice did not play. Press the button to try again.",
    yourTurn: "Your turn to say it",
    tap: "Tap to speak",
    stop: "Tap to stop",
    sending: "Sending your voice",
    writing: "Writing what you said",
    trySpeak: "Try speaking again",
    heard: "Dadi heard",
    quiet: "I couldn't hear that. Come a little closer and try again.",
    speechError: "Dadi could not hear that try. Press the microphone and speak again.",
    deniedTitle: "The microphone is off",
    deniedBody: "Allow the microphone from the lock icon in the address bar, then press Try again. You can still listen.",
    tryMic: "Try the microphone again",
    unsupported: "This browser cannot use the microphone. You can still listen to Dadi.",
    micError: "The microphone did not start. Press Try again.",
    previous: "Previous",
    next: "Next",
    done: "Back to my journey",
    goSpeak: "Speak to unlock",
    doneNote: "You practiced every sentence. Next, Dadi has a speaking challenge for you!",
    review: (languageName: string) => `A ${languageName} speaker is still checking these lesson drafts.`,
    listening: (seconds: number) => `Listening. ${seconds} seconds left. Tap to stop.`,
  },
  hi: {
    backStory: "कहानी पर वापस",
    wordOf: (current: number, total: number) => `वाक्य ${current} / ${total}`,
    beginnerHelp: "वाक्य देखो, दादी को सुनो, फिर बोलो।",
    understandsHelp: "पहले सुनो। वाक्य देखना हो तो बटन दबाओ।",
    showWords: "वाक्य दिखाओ",
    hideWords: "वाक्य छुपाओ",
    hiddenNote: "वाक्य छुपा है। सुनो, और देखना हो तो बटन दबाओ।",
    means: "इसका मतलब",
    hearSentence: "वाक्य सुनो",
    gettingVoice: "दादी की आवाज़ आ रही है",
    playing: "चल रहा है",
    voiceError: "दादी की आवाज़ नहीं चली। बटन फिर दबाओ।",
    yourTurn: "अब तुम बोलो",
    tap: "बोलने के लिए दबाओ",
    stop: "रोकने के लिए दबाओ",
    sending: "आवाज़ जा रही है",
    writing: "तुम्हारे शब्द लिख रहे हैं",
    trySpeak: "फिर से बोलो",
    heard: "दादी ने सुना",
    quiet: "सुनाई नहीं दिया। माइक के पास से एक बार और बोलो।",
    speechError: "इस बार सुन नहीं पाए। माइक दबाकर फिर बोलो।",
    deniedTitle: "माइक्रोफ़ोन बंद है",
    deniedBody: "पता पट्टी के लॉक आइकन से माइक्रोफ़ोन की अनुमति दो, फिर फिर से कोशिश करो। सुनना अभी भी हो सकता है।",
    tryMic: "माइक फिर आज़माओ",
    unsupported: "यह ब्राउज़र माइक नहीं चला सकता। दादी को सुनना फिर भी हो सकता है।",
    micError: "माइक शुरू नहीं हुआ। फिर से कोशिश करो।",
    previous: "पिछला",
    next: "अगला",
    done: "मेरी यात्रा पर वापस",
    goSpeak: "बोलकर अनलॉक करें",
    doneNote: "तुमने हर वाक्य का अभ्यास किया। अब दादी के साथ बोलने की चुनौती है!",
    review: (languageName: string) => `इन पाठों की जाँच अभी ${languageName} जानने वाले व्यक्ति कर रहे हैं।`,
    listening: (seconds: number) => `सुन रहे हैं। ${seconds} सेकंड बाकी। रोकने के लिए दबाओ।`,
  },
} as const;

export default function PhrasePlayer({ story }: PhrasePlayerProps) {
  const router = useRouter();
  const savedProfileData = useSyncExternalStore(
    subscribeToLearnerProfile,
    getLearnerProfileSnapshot,
    getServerLearnerProfileSnapshot,
  );
  const profile = parseLearnerProfile(savedProfileData);
  const language: SupportLanguage = profile?.supportLanguage ?? "en";
  const learningLanguage = profile?.learningLanguage ?? "gu-IN";
  const localized = useLocalizedStory(story, learningLanguage, language);
  const phrases = phraseLessonItems(localized.story ?? story);
  const [index, setIndex] = useState(0);
  const [textChoice, setTextChoice] = useState<boolean | null>(null);
  const [phase, setPhase] = useState<SpeechPhase>("idle");
  const [evalState, setEvalState] = useState<EvalState>("idle");
  const [evaluation, setEvaluation] = useState<EvalResult | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [notice, setNotice] = useState("");
  const [liveMessage, setLiveMessage] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  const text = copy[language];
  const phrase = phrases[index];
  const isBeginner = profile?.level === "beginner";
  const textVisible = textChoice === null ? isBeginner : textChoice;

  useEffect(() => {
    if (!profile) {
      router.replace("/onboarding");
    }
  }, [profile, router]);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [index]);

  async function handleClip(blob: Blob | null) {
    if (!phrase) return;
    if (!blob) {
      setPhase("idle");
      setEvaluation(null);
      setEvalState("idle");
      setNotice(text.quiet);
      setLiveMessage(text.quiet);
      return;
    }

    setNotice("");
    setEvaluation(null);
    setEvalState("idle");
    setPhase("uploading");
    setLiveMessage(text.sending);
    const showWriting = window.setTimeout(() => {
      setPhase("transcribing");
      setLiveMessage(text.writing);
    }, 700);

    try {
      const form = new FormData();
      const mimeType = blob.type || "audio/webm";
      const extension = mimeType.includes("mp4") ? "mp4" : "webm";
      form.append("audio", new File([blob], `speech.${extension}`, { type: mimeType }));
      form.append("learningLanguage", learningLanguage);
      const response = await fetch("/api/stt", { method: "POST", body: form });
      const payload: unknown = await response.json().catch(() => null);
      window.clearTimeout(showWriting);

      if (!response.ok) {
        const message =
          payload &&
          typeof payload === "object" &&
          "error" in payload &&
          typeof payload.error === "string"
            ? payload.error
            : text.speechError;
        setPhase("error");
        setNotice(message);
        setLiveMessage(message);
        return;
      }

      const transcriptText =
        payload &&
        typeof payload === "object" &&
        "transcript" in payload &&
        typeof payload.transcript === "string"
          ? payload.transcript.trim()
          : "";

      setPhase("idle");
      if (!transcriptText) {
        setNotice(text.quiet);
        setLiveMessage(text.quiet);
        return;
      }

      setEvalState("evaluating");
      const evalResponse = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storyId: story.id,
          phraseId: phrase.id,
          transcript: transcriptText,
          supportLanguage: language,
          learningLanguage,
          attempt,
        }),
      });

      const evalPayload: unknown = await evalResponse.json().catch(() => null);
      if (!evalResponse.ok || !evalPayload || typeof evalPayload !== "object" || !("result" in evalPayload)) {
        setEvalState("retry");
        setEvaluation({
          result: "retry",
          transcript: transcriptText,
          feedbackGujarati: "ફરી પ્રયાસ કરો",
          feedbackSupport: text.speechError,
        });
        return;
      }

      const resultData = evalPayload as EvalResult;
      setEvaluation(resultData);
      setLiveMessage(`${text.heard}: ${transcriptText}`);
      if (resultData.result === "pass") {
        setEvalState("success");
      } else {
        setAttempt((prev) => prev + 1);
        setEvalState(resultData.result === "needs_help" ? "needs_help" : "retry");
      }
    } catch {
      window.clearTimeout(showWriting);
      setPhase("error");
      setNotice(text.speechError);
      setLiveMessage(text.speechError);
    }
  }

  const recorder = useRecorder(handleClip);

  if (!profile || !phrase || !localized.story) {
    return (
      <PageLoading message={localized.error || "Getting your words ready…"} />
    );
  }

  function stopPlayback() {
    window.dispatchEvent(new Event("apni-boli:stop-audio"));
  }

  function goTo(nextIndex: number) {
    stopPlayback();
    setIndex(nextIndex);
    setPhase("idle");
    setEvaluation(null);
    setEvalState("idle");
    setAttempt(0);
    setNotice("");
    setTextChoice(null);
    const message = text.wordOf(nextIndex + 1, phrases.length);
    setLiveMessage(message);
  }

  async function onMicPress() {
    if (phase === "uploading" || phase === "transcribing" || evalState === "evaluating") return;
    if (recorder.status === "recording" || phase === "recording") {
      recorder.stop();
      return;
    }

    stopPlayback();
    setNotice("");
    setEvaluation(null);
    setEvalState("idle");
    const started = await recorder.start();
    if (started === "started") {
      setPhase("recording");
      setLiveMessage(text.listening(15));
      return;
    }

    setPhase("idle");
  }

  const micLabel =
    phase === "recording"
      ? text.stop
      : phase === "uploading"
        ? text.sending
        : phase === "transcribing"
          ? text.writing
          : phase === "error"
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
        <Link className="settings-link" href={`/story/${story.id}`}>
          {text.backStory}
        </Link>
      </header>

      <div className="learn-main">
        <p className="visually-hidden" aria-live="polite">
          {liveMessage}
        </p>
        <p className="learn-progress" aria-hidden="true">
          {text.wordOf(index + 1, phrases.length)}
        </p>
        <ol className="learn-dots" aria-label={text.wordOf(index + 1, phrases.length)}>
          {phrases.map((item, itemIndex) => (
            <li key={item.id}>
              <button
                type="button"
                className={`learn-dot ${itemIndex === index ? "learn-dot--current" : ""}`}
                aria-current={itemIndex === index ? "step" : undefined}
                aria-label={text.wordOf(itemIndex + 1, phrases.length)}
                onClick={() => goTo(itemIndex)}
              />
            </li>
          ))}
        </ol>

        <section className="learn-card" aria-labelledby="phrase-heading">
          <div className="learn-dadi">
            <Image src="/ai%20dadi.png" alt="" width={96} height={96} />
            <div>
              <p className="eyebrow">{story.title[language]}</p>
              <h1 id="phrase-heading" ref={headingRef} tabIndex={-1}>
                {text.wordOf(index + 1, phrases.length)}
              </h1>
            </div>
          </div>

          <p className="learn-help">{isBeginner ? text.beginnerHelp : text.understandsHelp}</p>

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
            <div className="learn-words" lang={learningLanguage}>
              <p className="gujarati-display">{phrase.usage}</p>
              <p className="learn-meaning">
                <span>{text.means}</span>
                {phrase.usageMeaning[language]}
              </p>
            </div>
          ) : (
            <p className="learn-hidden-note">{text.hiddenNote}</p>
          )}

          <div className="learn-audio-row">
            <AudioButton
              contentId={phrase.usageContentId}
              fileName={localizedAudioFileName(phrase.usageContentId, learningLanguage)}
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
              phase={phase === "recording" && recorder.status !== "recording" ? "idle" : phase}
              label={micLabel}
              secondsLeft={recorder.secondsLeft}
              onPress={() => void onMicPress()}
            />
            {phase === "recording" && <p className="learn-seconds">{text.listening(recorder.secondsLeft)}</p>}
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
            replayContentId={phrase.usageContentId}
            replayFileName={localizedAudioFileName(phrase.usageContentId, learningLanguage)}
            isLastChallenge={index === phrases.length - 1}
            onContinue={() => {
              if (index < phrases.length - 1) {
                goTo(index + 1);
              } else if (story.challenges.length > 0) {
                router.push(`/story/${story.id}/speak`);
              } else {
                router.push("/journey");
              }
            }}
          />

          {!story.reviewed && <p className="story-review-note">{text.review(getLearningLanguage(learningLanguage)?.name ?? "selected-language")}</p>}
        </section>

        {index === phrases.length - 1 && <p className="learn-done-note">{text.doneNote}</p>}

        <div className="learn-nav">
          <button
            type="button"
            className="button learn-secondary"
            onClick={() => goTo(index - 1)}
            disabled={index === 0}
          >
            {text.previous}
          </button>
          {index < phrases.length - 1 ? (
            <button type="button" className="button app-primary-button learn-next" onClick={() => goTo(index + 1)}>
              {text.next} <span aria-hidden="true">→</span>
            </button>
          ) : story.challenges.length > 0 ? (
            <Link className="button app-primary-button learn-next" href={`/story/${story.id}/speak`}>
              {text.goSpeak} <span aria-hidden="true">→</span>
            </Link>
          ) : (
            <Link className="button app-primary-button learn-next" href="/journey">
              {text.done} <span aria-hidden="true">→</span>
            </Link>
          )}
        </div>
      </div>
    </main>
  );
}
