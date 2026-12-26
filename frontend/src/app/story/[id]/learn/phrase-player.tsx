"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import AudioButton from "@/components/AudioButton";
import MicButton from "@/components/MicButton";
import { orderedStoryIds, phraseLessonItems } from "@/lib/content";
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
import { useRecorder } from "@/lib/useRecorder";
import type { Story, SupportLanguage } from "@/lib/types";

type PhrasePlayerProps = {
  story: Story;
};

type SpeechPhase = "idle" | "recording" | "uploading" | "transcribing" | "error";

const copy = {
  en: {
    backStory: "Back to the story",
    wordOf: (current: number, total: number) => `Word ${current} of ${total}`,
    beginnerHelp: "Look at the word, hear Dadi, then say it.",
    understandsHelp: "Listen first. Show the words when you want them.",
    showWords: "Show the words",
    hideWords: "Hide the words",
    hiddenNote: "The words are hidden. Listen, then show them if you want.",
    means: "This means",
    sentence: "In a sentence",
    hearWord: "Hear the word",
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
    previous: "Previous word",
    next: "Next word",
    done: "Back to my journey",
    goSpeak: "Speak to unlock",
    doneNote: "You practiced every word. Next, Dadi has a speaking challenge for you!",
    review: "A Gujarati speaker is still checking these words.",
    listening: (seconds: number) => `Listening. ${seconds} seconds left. Tap to stop.`,
  },
  hi: {
    backStory: "कहानी पर वापस",
    wordOf: (current: number, total: number) => `शब्द ${current} / ${total}`,
    beginnerHelp: "शब्द देखो, दादी को सुनो, फिर बोलो।",
    understandsHelp: "पहले सुनो। शब्द देखने हों तो बटन दबाओ।",
    showWords: "शब्द दिखाओ",
    hideWords: "शब्द छुपाओ",
    hiddenNote: "शब्द छुपे हैं। सुनो, और देखना हो तो बटन दबाओ।",
    means: "इसका मतलब",
    sentence: "एक वाक्य में",
    hearWord: "शब्द सुनो",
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
    previous: "पिछला शब्द",
    next: "अगला शब्द",
    done: "मेरी यात्रा पर वापस",
    goSpeak: "बोलकर अनलॉक करें",
    doneNote: "तुमने हर शब्द का अभ्यास किया। अब दादी के साथ बोलने की चुनौती है!",
    review: "ये शब्द अभी एक गुजराती जानने वाले व्यक्ति जाँच रहे हैं।",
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
  const savedProgressData = useSyncExternalStore(
    subscribeToProgress,
    getProgressSnapshot,
    getServerProgressSnapshot,
  );
  const profile = parseLearnerProfile(savedProfileData);
  const progress = parseProgress(savedProgressData);
  const unlocked = isStoryUnlocked(story.order, progress, orderedStoryIds);
  const phrases = phraseLessonItems(story);
  const [index, setIndex] = useState(0);
  const [textChoice, setTextChoice] = useState<boolean | null>(null);
  const [phase, setPhase] = useState<SpeechPhase>("idle");
  const [transcript, setTranscript] = useState("");
  const [notice, setNotice] = useState("");
  const [liveMessage, setLiveMessage] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  const language: SupportLanguage = profile?.supportLanguage ?? "en";
  const text = copy[language];
  const phrase = phrases[index];
  const isBeginner = profile?.level === "beginner";
  const textVisible = textChoice === null ? isBeginner : textChoice;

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
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [index]);

  const handleClip = useCallback(
    async (blob: Blob | null) => {
      if (!blob) {
        setPhase("idle");
        setTranscript("");
        setNotice(text.quiet);
        setLiveMessage(text.quiet);
        return;
      }

      setNotice("");
      setTranscript("");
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

        setTranscript(transcriptText);
        setLiveMessage(`${text.heard}: ${transcriptText}`);
      } catch {
        window.clearTimeout(showWriting);
        setPhase("error");
        setNotice(text.speechError);
        setLiveMessage(text.speechError);
      }
    },
    [text],
  );

  const recorder = useRecorder(handleClip);

  if (!profile || !unlocked || !phrase) {
    return (
      <main className="app-shell app-loading" aria-live="polite">
        Getting your words ready…
      </main>
    );
  }

  function stopPlayback() {
    window.dispatchEvent(new Event("apni-boli:stop-audio"));
  }

  function goTo(nextIndex: number) {
    stopPlayback();
    setIndex(nextIndex);
    setPhase("idle");
    setTranscript("");
    setNotice("");
    setTextChoice(null);
    const message = text.wordOf(nextIndex + 1, phrases.length);
    setLiveMessage(message);
  }

  async function onMicPress() {
    if (phase === "uploading" || phase === "transcribing") return;
    if (recorder.status === "recording" || phase === "recording") {
      recorder.stop();
      return;
    }

    stopPlayback();
    setNotice("");
    setTranscript("");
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
            <div className="learn-words" lang="gu">
              <p className="gujarati-display">{phrase.gujarati}</p>
              <p className="learn-transliteration" lang="en">
                {phrase.transliteration}
              </p>
              <p className="learn-meaning">
                <span>{text.means}</span>
                {phrase.meaning[language]}
              </p>
              <div className="learn-sentence">
                <p className="learn-kicker">{text.sentence}</p>
                <p className="gujarati-sentence" lang="gu">
                  {phrase.usage}
                </p>
                <p lang={language}>{phrase.usageMeaning[language]}</p>
              </div>
            </div>
          ) : (
            <p className="learn-hidden-note">{text.hiddenNote}</p>
          )}

          <div className="learn-audio-row">
            <AudioButton
              contentId={phrase.contentId}
              fileName={phrase.fileName}
              label={text.hearWord}
              busyLabel={text.gettingVoice}
              playingLabel={text.playing}
              errorLabel={text.voiceError}
            />
            {phrase.usage.trim() && (
              <AudioButton
                contentId={phrase.usageContentId}
                fileName={phrase.usageFileName}
                label={text.hearSentence}
                busyLabel={text.gettingVoice}
                playingLabel={text.playing}
                errorLabel={text.voiceError}
              />
            )}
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

          {transcript && (
            <section className="learn-callout learn-callout--heard" aria-live="polite">
              <h2>
                <span aria-hidden="true">✓ </span>
                {text.heard}
              </h2>
              <p className="gujarati-sentence" lang="gu">
                {transcript}
              </p>
            </section>
          )}

          {!story.reviewed && <p className="story-review-note">{text.review}</p>}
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
