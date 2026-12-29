"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import MicButton from "@/components/MicButton";
import PageLoading from "@/components/PageLoading";
import { getLearningLanguage, type LearningLanguage } from "@/lib/languages";
import { getLearnerProfileSnapshot, getServerLearnerProfileSnapshot, parseLearnerProfile, subscribeToLearnerProfile } from "@/lib/learner";
import { useRecorder } from "@/lib/useRecorder";
import type { EvalResult } from "@/lib/types";

type SourceLanguage = "en-IN" | "hi-IN";
type PracticeResult = EvalResult & { targetPhrase: string };
type MicPhase = "idle" | "recording" | "uploading" | "transcribing" | "error";

function audioBlob(base64: string): Blob {
  const bytes = Uint8Array.from(atob(base64), (character) => character.charCodeAt(0));
  return new Blob([bytes], { type: "audio/mpeg" });
}

export default function PhrasePracticePage() {
  const router = useRouter();
  const savedProfile = useSyncExternalStore(subscribeToLearnerProfile, getLearnerProfileSnapshot, getServerLearnerProfileSnapshot);
  const profile = parseLearnerProfile(savedProfile);
  const [sourceLanguage, setSourceLanguage] = useState<SourceLanguage>(profile?.supportLanguage === "hi" ? "hi-IN" : "en-IN");
  const [sourceText, setSourceText] = useState("");
  const [targetPhrase, setTargetPhrase] = useState("");
  const [audioUrl, setAudioUrl] = useState("");
  const [phase, setPhase] = useState<MicPhase>("idle");
  const [busy, setBusy] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [result, setResult] = useState<PracticeResult | null>(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!profile) router.replace("/auth?next=/practice");
  }, [profile, router]);

  useEffect(() => () => {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
  }, [audioUrl]);

  const learningLanguage: LearningLanguage = profile?.learningLanguage ?? "gu-IN";
  const languageInfo = getLearningLanguage(learningLanguage);

  async function preparePhrase() {
    const trimmed = sourceText.trim();
    if (!trimmed) {
      setNotice("Write something you’d like to say first.");
      return;
    }
    setBusy(true);
    setNotice("");
    setResult(null);
    setTranscript("");
    try {
      const response = await fetch("/api/phrase-practice/speak", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: trimmed, sourceLanguage, learningLanguage }),
      });
      const data: unknown = await response.json().catch(() => null);
      if (!response.ok || !data || typeof data !== "object" || !("translatedText" in data) || typeof data.translatedText !== "string" || !("audioBase64" in data) || typeof data.audioBase64 !== "string") {
        throw new Error(data && typeof data === "object" && "error" in data && typeof data.error === "string" ? data.error : "Dadi could not prepare that phrase. Try again.");
      }
      const nextUrl = URL.createObjectURL(audioBlob(data.audioBase64));
      setAudioUrl(nextUrl);
      setTargetPhrase(data.translatedText);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Dadi could not prepare that phrase. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleClip(blob: Blob | null) {
    if (!blob) {
      setPhase("error");
      setNotice("That recording was empty. Try speaking again.");
      return;
    }
    setPhase("uploading");
    setNotice("");
    const form = new FormData();
    form.append("audio", blob, "phrase-practice.webm");
    form.append("learningLanguage", learningLanguage);
    try {
      const response = await fetch("/api/stt", { method: "POST", body: form });
      const data: unknown = await response.json().catch(() => null);
      if (!response.ok || !data || typeof data !== "object" || !("transcript" in data) || typeof data.transcript !== "string") {
        throw new Error(data && typeof data === "object" && "error" in data && typeof data.error === "string" ? data.error : "Dadi could not hear that try. Please speak again.");
      }
      setTranscript(data.transcript);
      setPhase("transcribing");
      const checkResponse = await fetch("/api/phrase-practice/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sourceText, sourceLanguage, learningLanguage, transcript: data.transcript }),
      });
      const checkData: unknown = await checkResponse.json().catch(() => null);
      if (!checkResponse.ok || !checkData || typeof checkData !== "object" || !("result" in checkData) || !("feedbackSupport" in checkData) || typeof checkData.feedbackSupport !== "string" || !("targetPhrase" in checkData) || typeof checkData.targetPhrase !== "string") {
        throw new Error(checkData && typeof checkData === "object" && "error" in checkData && typeof checkData.error === "string" ? checkData.error : "Dadi could not review that try. Please try again.");
      }
      setResult(checkData as PracticeResult);
      setPhase("idle");
    } catch (error) {
      setPhase("error");
      setNotice(error instanceof Error ? error.message : "Dadi could not review that try. Please try again.");
    }
  }

  const recorder = useRecorder(handleClip, 15_000);
  async function toggleRecording() {
    setNotice("");
    if (recorder.status === "recording") {
      recorder.stop();
      return;
    }
    setResult(null);
    const status = await recorder.start();
    if (status === "started") setPhase("recording");
    if (status === "denied") {
      setPhase("error");
      setNotice("Allow microphone access in your browser settings, then try again.");
    } else if (status === "unsupported" || status === "error") {
      setPhase("error");
      setNotice("The microphone could not start. Please try again.");
    }
  }

  if (!profile) return <PageLoading message="Opening your profile setup…" />;

  return (
    <main className="app-shell phrase-practice-shell">
      <header className="app-header">
        <Link className="wordmark app-wordmark" href="/" aria-label="Apni Boli home"><span className="wordmark-mark" aria-hidden="true">✳</span><span>apni boli</span></Link>
        <div className="phrase-practice-header-actions">
          <span className="phrase-language-chip">Learning {languageInfo?.name}</span>
          <Link className="settings-link" href="/journey">Back to my journey</Link>
        </div>
      </header>

      <section className="phrase-practice-hero">
        <div className="phrase-practice-hero-copy">
          <p className="eyebrow">Your words · Your language</p>
          <h1>Say what matters<br />to you.</h1>
          <p>Write something you want to say in a language you know. Dadi will help you say it in {languageInfo?.name}, then gently listen to your try.</p>
          <div className="phrase-practice-steps" aria-label="Practice steps"><span>01 Write</span><i /> <span>02 Listen</span><i /> <span>03 Say it</span></div>
        </div>
        <div className="phrase-practice-hero-art"><div className="phrase-art-orbit" /><Image src="/ai%20dadi.png" alt="Dadi is ready to help you practise your own phrase" width={700} height={700} priority /><span className="phrase-art-note">Your own words<br />belong here <b>♡</b></span></div>
      </section>

      <section className="phrase-practice-card" aria-labelledby="phrase-practice-title">
        <div className="phrase-practice-card-heading">
          <div><p className="eyebrow">A little practice made personal</p><h2 id="phrase-practice-title">What would you like to say?</h2></div>
          <span className="phrase-card-spark" aria-hidden="true">✳</span>
        </div>
        <label className="field-label" htmlFor="phrase-source-language">I’ll write it in</label>
        <select id="phrase-source-language" className="text-input phrase-source-select" value={sourceLanguage} onChange={(event) => setSourceLanguage(event.target.value as SourceLanguage)}>
          <option value="en-IN">English</option><option value="hi-IN">हिन्दी (Hindi)</option>
        </select>
        <label className="field-label" htmlFor="phrase-source-text">Your phrase <span>Up to 300 characters</span></label>
        <textarea id="phrase-source-text" className="phrase-source-textarea" maxLength={300} value={sourceText} onChange={(event) => { setSourceText(event.target.value); setTargetPhrase(""); setAudioUrl(""); setTranscript(""); setResult(null); }} placeholder={sourceLanguage === "en-IN" ? "I miss the stories you tell me…" : "मुझे आपकी सुनाई कहानियाँ याद आती हैं…"} />
        <div className="phrase-practice-card-footer"><span>{sourceText.length} / 300</span><button className="button app-primary-button" type="button" onClick={() => void preparePhrase()} disabled={busy || !sourceText.trim()}>{busy ? "Dadi is getting it ready…" : "Translate and let Dadi say it"}<span aria-hidden="true"> →</span></button></div>

        {targetPhrase && <div className="phrase-practice-result" lang={learningLanguage}>
          <div className="phrase-result-heading"><span className="phrase-result-icon" aria-hidden="true">♫</span><div><p className="eyebrow">In {languageInfo?.name}</p><h3>{targetPhrase}</h3></div></div>
          <audio className="phrase-audio-player" controls src={audioUrl}>Your browser cannot play this audio.</audio>
          <p className="phrase-result-instruction">Listen as many times as you like. When you’re ready, say the phrase back to Dadi.</p>
          <MicButton phase={phase} label={recorder.status === "recording" ? `Tap to finish · ${recorder.secondsLeft}s` : phase === "uploading" ? "Sending your voice…" : phase === "transcribing" ? "Dadi is listening…" : "Say it to Dadi"} secondsLeft={recorder.status === "recording" ? recorder.secondsLeft : undefined} disabled={busy || phase === "uploading" || phase === "transcribing"} onPress={() => void toggleRecording()} />
          {transcript && <div className="phrase-transcript"><span>Your words</span><strong lang={learningLanguage}>{transcript}</strong></div>}
          {result && <div className={`phrase-check-result ${result.result === "pass" ? "phrase-check-result--pass" : ""}`} role="status"><span aria-hidden="true">{result.result === "pass" ? "✦" : "♡"}</span><div><strong>{result.result === "pass" ? "You said it!" : "Nice try. Let’s listen once more."}</strong><p>{result.feedbackSupport}</p></div></div>}
        </div>}
        {notice && <p className="phrase-practice-notice" role="status">{notice}</p>}
      </section>
      <p className="phrase-practice-private-note">Your recording is used to make this transcript and check your phrase. It is not saved as a voice recording.</p>
    </main>
  );
}
