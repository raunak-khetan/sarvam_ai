"use client";

import Image from "next/image";
import { useCallback, useState } from "react";
import AudioButton from "@/components/AudioButton";
import MicButton from "@/components/MicButton";
import { speakableFileName } from "@/lib/content";
import { useRecorder } from "@/lib/useRecorder";
import type { Story, SupportLanguage } from "@/lib/types";

type DailyStoryBoardProps = {
  story: Story;
  supportLanguage: SupportLanguage;
};

const copy = {
  en: {
    today: "Today’s story board",
    listen: "Listen to the whole story",
    loading: "Getting the story voice",
    playing: "Playing the story",
    audioError: "The story audio did not play. Please try again.",
    read: "Read along",
    draft: "Draft story · awaiting fluent Gujarati review",
    recapTitle: "Tell the story back in Gujarati",
    recapBody: "Use your own words. Tell Dadi what happened and what you remember. You can replay the story whenever you need.",
    tap: "Tap to tell your story",
    stop: "Tap to finish your retelling",
    sending: "Sending your recording",
    transcribing: "Listening to your story",
    listening: (seconds: number) => `Listening · ${seconds}s left`,
    transcript: "Your retelling in Gujarati",
    placeholder: "Your spoken words will appear here. You can also type your retelling.",
    check: "See if it fits the story",
    checking: "Dadi is listening to your retelling",
    tryAgain: "Try your retelling again",
    matched: "Story moment remembered",
    retry: "Listen again and try one part of the story",
    micDenied: "Allow microphone access in your browser settings, then try again.",
    micError: "The microphone could not start. Please try again.",
    empty: "Tell or type a little of the story first.",
    reviewNote: "AI feedback checks story meaning, not pronunciation. This draft narration still needs fluent-speaker review.",
  },
  hi: {
    today: "आज की कहानी",
    listen: "पूरी कहानी सुनो",
    loading: "कहानी की आवाज़ तैयार हो रही है",
    playing: "कहानी चल रही है",
    audioError: "कहानी की आवाज़ नहीं चली। फिर कोशिश करो।",
    read: "साथ-साथ पढ़ो",
    draft: "कहानी का मसौदा · गुजराती जानने वाले व्यक्ति की जाँच बाकी",
    recapTitle: "कहानी अपनी गुजराती में सुनाओ",
    recapBody: "अपने शब्दों में बताओ कि कहानी में क्या हुआ और तुम्हें क्या याद रहा। चाहो तो कहानी फिर से सुनो।",
    tap: "कहानी सुनाने के लिए दबाओ",
    stop: "कहानी पूरी हो जाए तो दबाओ",
    sending: "तुम्हारी रिकॉर्डिंग भेज रहे हैं",
    transcribing: "तुम्हारी कहानी सुन रहे हैं",
    listening: (seconds: number) => `सुन रहे हैं · ${seconds} सेकंड बाकी`,
    transcript: "तुम्हारी गुजराती कहानी",
    placeholder: "तुम्हारे बोले शब्द यहाँ दिखेंगे। चाहो तो लिख भी सकते हो।",
    check: "देखें कि कहानी से मेल खाती है",
    checking: "दादी तुम्हारी कहानी सुन रही हैं",
    tryAgain: "फिर से सुनाकर देखो",
    matched: "कहानी का पल याद रहा",
    retry: "फिर सुनो और कहानी का एक हिस्सा बताओ",
    micDenied: "ब्राउज़र सेटिंग में माइक की अनुमति दो, फिर कोशिश करो।",
    micError: "माइक शुरू नहीं हो पाया। फिर से कोशिश करो।",
    empty: "पहले कहानी का थोड़ा हिस्सा बोलो या लिखो।",
    reviewNote: "AI कहानी का अर्थ देखता है, उच्चारण नहीं। इस मसौदे की गुजराती जानने वाले व्यक्ति से जाँच अभी बाकी है।",
  },
} as const;

export default function DailyStoryBoard({ story, supportLanguage }: DailyStoryBoardProps) {
  const narration = story.narration;
  const text = copy[supportLanguage];
  const [transcript, setTranscript] = useState("");
  const [micPhase, setMicPhase] = useState<"idle" | "recording" | "uploading" | "transcribing" | "error">("idle");
  const [result, setResult] = useState<{ fitsStory: boolean; feedback: string } | null>(null);
  const [notice, setNotice] = useState("");

  const handleClip = useCallback(async (blob: Blob | null) => {
    setNotice("");
    setResult(null);
    if (!blob) {
      setMicPhase("error");
      setNotice(text.micError);
      return;
    }
    setMicPhase("uploading");
    const form = new FormData();
    form.append("audio", blob, "story-retelling.webm");
    try {
      const response = await fetch("/api/stt", { method: "POST", body: form });
      const payload: unknown = await response.json().catch(() => null);
      if (!response.ok || !payload || typeof payload !== "object" || !("transcript" in payload) || typeof payload.transcript !== "string") {
        setMicPhase("error");
        setNotice(payload && typeof payload === "object" && "error" in payload && typeof payload.error === "string" ? payload.error : text.micError);
        return;
      }
      setTranscript(payload.transcript);
      setMicPhase("idle");
    } catch {
      setMicPhase("error");
      setNotice(text.micError);
    }
  }, [text.micError]);

  const recorder = useRecorder(handleClip, 25_000);
  const onMicPress = async () => {
    if (recorder.status === "recording") {
      recorder.stop();
      return;
    }
    setResult(null);
    setNotice("");
    const status = await recorder.start();
    if (status === "started") setMicPhase("recording");
    if (status === "denied") {
      setMicPhase("error");
      setNotice(text.micDenied);
    } else if (status === "error" || status === "unsupported") {
      setMicPhase("error");
      setNotice(text.micError);
    }
  };

  async function checkRetelling() {
    const cleaned = transcript.trim();
    if (!cleaned) {
      setNotice(text.empty);
      return;
    }
    setNotice("");
    setResult(null);
    setMicPhase("transcribing");
    try {
      const response = await fetch("/api/story-reflection", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ storyId: story.id, transcript: cleaned, supportLanguage }),
      });
      const payload: unknown = await response.json().catch(() => null);
      if (!response.ok || !payload || typeof payload !== "object" || !("fitsStory" in payload) || !("feedback" in payload) || typeof payload.fitsStory !== "boolean" || typeof payload.feedback !== "string") {
        setMicPhase("error");
        setNotice(payload && typeof payload === "object" && "error" in payload && typeof payload.error === "string" ? payload.error : text.micError);
        return;
      }
      setResult({ fitsStory: payload.fitsStory, feedback: payload.feedback });
      setMicPhase("idle");
    } catch {
      setMicPhase("error");
      setNotice(text.micError);
    }
  }

  if (!narration?.gujarati.trim()) return null;
  const storyAudioId = `${story.id}:story`;
  const art = story.id === "family-dinner" ? "/dish.png" : story.id === "visiting-dadi" ? "/gate.png" : "/kite.png";
  const artAlt = story.id === "family-dinner" ? "A family meal ready to share" : story.id === "visiting-dadi" ? "A welcoming home gate" : "A bright kite flying above rooftops";

  return (
    <section className="daily-story-board" aria-labelledby="daily-story-heading">
      <div className="daily-story-topline">
        <span className="daily-story-day"><span aria-hidden="true">☀</span> {text.today}</span>
        <span className="daily-story-length">{Math.max(2, Math.ceil(narration.gujarati.length / 230))} min read</span>
      </div>
      <div className="daily-story-layout">
        <div className="daily-story-narrative">
          <div className="daily-story-title-row">
            <div>
              <p className="eyebrow">Story board · {story.title[supportLanguage]}</p>
              <h2 id="daily-story-heading">{narration.title[supportLanguage]}</h2>
            </div>
            <span className="daily-story-decoration" aria-hidden="true">✳</span>
          </div>
          <p className="daily-story-summary">{narration.support[supportLanguage]}</p>
          <AudioButton
            contentId={storyAudioId}
            fileName={speakableFileName(storyAudioId)}
            label={text.listen}
            busyLabel={text.loading}
            playingLabel={text.playing}
            errorLabel={text.audioError}
          />
          <div className="daily-story-script" lang="gu">
            <span className="daily-story-script-label">{text.read}</span>
            {narration.gujarati.split("\n\n").map((paragraph, index) => (
              <p key={`${story.id}-paragraph-${index}`}>{paragraph}</p>
            ))}
          </div>
          {!narration.reviewed && <p className="daily-story-draft">✎ {text.draft}</p>}
        </div>
        <aside className="daily-story-art">
          <Image src={art} alt={artAlt} width={1024} height={1024} />
          <div className="daily-story-art-note"><span aria-hidden="true">♡</span><span>{story.title[supportLanguage]}<small>Listen · Imagine · Retell</small></span></div>
          <span className="daily-story-art-spark" aria-hidden="true">✦</span>
        </aside>
      </div>

      <div className="story-retell-card">
        <div className="story-retell-copy">
          <span className="story-retell-step">Your turn · Tell it your way</span>
          <h3>{text.recapTitle}</h3>
          <p>{text.recapBody}</p>
        </div>
        <div className="story-retell-controls">
          <MicButton
            phase={micPhase === "transcribing" ? "uploading" : micPhase}
            label={recorder.status === "recording" ? text.stop : micPhase === "uploading" ? text.sending : micPhase === "transcribing" ? text.checking : text.tap}
            secondsLeft={recorder.status === "recording" ? recorder.secondsLeft : undefined}
            onPress={() => void onMicPress()}
          />
          {recorder.status === "recording" && <p className="story-retell-timer">{text.listening(recorder.secondsLeft)}</p>}
        </div>
        <label className="story-retell-label" htmlFor="story-retelling">{text.transcript}</label>
        <textarea id="story-retelling" className="story-retell-input" value={transcript} onChange={(event) => { setTranscript(event.target.value); setResult(null); }} placeholder={text.placeholder} maxLength={1800} />
        <button className="button app-primary-button story-retell-submit" type="button" onClick={() => void checkRetelling()} disabled={micPhase === "uploading" || micPhase === "recording" || micPhase === "transcribing"}>
          {micPhase === "transcribing" ? text.checking : text.check}
        </button>
        {notice && <p className="story-retell-notice" role="status">{notice}</p>}
        {result && (
          <div className={`story-retell-result ${result.fitsStory ? "story-retell-result--pass" : "story-retell-result--retry"}`} role="status">
            <strong>{result.fitsStory ? text.matched : text.retry}</strong>
            <p>{result.feedback}</p>
          </div>
        )}
        <p className="story-retell-review">{text.reviewNote}</p>
      </div>
    </section>
  );
}
