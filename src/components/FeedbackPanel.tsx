"use client";

import AudioButton from "@/components/AudioButton";
import type { EvalResult, SupportLanguage } from "@/lib/types";
import type { LearningLanguage } from "@/lib/languages";

type FeedbackPanelProps = {
  state: "idle" | "evaluating" | "success" | "retry" | "needs_help";
  evaluation: EvalResult | null;
  language: SupportLanguage;
  learningLanguage?: LearningLanguage;
  replayContentId?: string;
  replayFileName?: string;
  isLastChallenge: boolean;
  onContinue: () => void;
};

const copy = {
  en: {
    evaluating: "Dadi is listening closely…",
    heard: "Dadi heard",
    hintLabel: "Gentle hint",
    replayPhrase: "Hear the phrase",
    gettingVoice: "Getting Dadi's voice",
    playing: "Playing",
    voiceError: "Dadi's voice did not play. Try again.",
    nextChallenge: "Next challenge",
    finishStory: "Finish story",
    tryAgainNote: "Tap the microphone above whenever you're ready to try again.",
  },
  hi: {
    evaluating: "दादी ध्यान से सुन रही हैं…",
    heard: "दादी ने सुना",
    hintLabel: "छोटी सी मदद",
    replayPhrase: "शब्द फिर सुनो",
    gettingVoice: "दादी की आवाज़ आ रही है",
    playing: "चल रहा है",
    voiceError: "दादी की आवाज़ नहीं चली। फिर से कोशिश करो।",
    nextChallenge: "अगली चुनौती",
    finishStory: "कहानी पूरी करें",
    tryAgainNote: "तैयार होने पर ऊपर माइक दबाकर फिर से बोलो।",
  },
} as const;

export default function FeedbackPanel({
  state,
  evaluation,
  language,
  learningLanguage = "gu-IN",
  replayContentId,
  replayFileName,
  isLastChallenge,
  onContinue,
}: FeedbackPanelProps) {
  const text = copy[language];

  if (state === "idle") return null;

  if (state === "evaluating") {
    return (
      <section className="feedback-panel feedback-panel--evaluating" aria-live="polite">
        <p className="feedback-title">
          <span aria-hidden="true">✨ </span>
          {text.evaluating}
        </p>
      </section>
    );
  }

  if (!evaluation) return null;

  const isPass = state === "success";
  const isHelp = state === "needs_help";

  return (
    <section
      className={`feedback-panel ${
        isPass
          ? "feedback-panel--success"
          : isHelp
            ? "feedback-panel--help"
            : "feedback-panel--retry"
      }`}
      aria-live="polite"
    >
      <p className="feedback-badge">
        <span aria-hidden="true">{isPass ? "🎉 " : isHelp ? "💡 " : "💬 "}</span>
        {learningLanguage === "gu-IN" && evaluation.feedbackGujarati && <span className="gujarati-inline" lang={learningLanguage}>
          {evaluation.feedbackGujarati}
        </span>}
      </p>

      <p className="feedback-support">{evaluation.feedbackSupport}</p>

      {evaluation.transcript && (
        <p className="feedback-transcript">
          <span>{text.heard}: </span>
          <strong lang={learningLanguage}>{evaluation.transcript}</strong>
        </p>
      )}

      {!isPass && evaluation.hint && (
        <p className="feedback-hint">
          <strong>{text.hintLabel}: </strong>
          {evaluation.hint}
        </p>
      )}

      {!isPass && replayContentId && replayFileName && (
        <div className="feedback-actions">
          <AudioButton
            contentId={replayContentId}
            fileName={replayFileName}
            label={text.replayPhrase}
            busyLabel={text.gettingVoice}
            playingLabel={text.playing}
            errorLabel={text.voiceError}
            learningLanguage={learningLanguage}
          />
          <p className="feedback-retry-note">{text.tryAgainNote}</p>
        </div>
      )}

      {isPass && (
        <div className="feedback-actions">
          <button type="button" className="button app-primary-button learn-next" onClick={onContinue}>
            {isLastChallenge ? text.finishStory : text.nextChallenge} <span aria-hidden="true">→</span>
          </button>
        </div>
      )}
    </section>
  );
}
