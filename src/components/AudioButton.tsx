"use client";

import { useEffect, useRef, useState } from "react";
import type { LearningLanguage } from "@/lib/languages";

type AudioButtonProps = {
  contentId: string;
  fileName: string;
  label: string;
  busyLabel: string;
  playingLabel: string;
  errorLabel: string;
  learningLanguage?: LearningLanguage;
};

type AudioState = "idle" | "loading" | "playing" | "error";

export default function AudioButton({
  contentId,
  fileName,
  label,
  busyLabel,
  playingLabel,
  errorLabel,
  learningLanguage = "gu-IN",
}: AudioButtonProps) {
  const [state, setState] = useState<AudioState>("idle");
  const [error, setError] = useState("");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);

  function releaseAudio() {
    audioRef.current?.pause();
    audioRef.current = null;
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
  }

  useEffect(() => {
    const stop = () => {
      releaseAudio();
      setState("idle");
    };
    window.addEventListener("apni-boli:stop-audio", stop);
    return () => {
      window.removeEventListener("apni-boli:stop-audio", stop);
      releaseAudio();
    };
  }, []);

  async function sourceUrl(): Promise<string> {
    const cachedUrl = `/audio/${fileName}.mp3`;
    if (learningLanguage === "gu-IN") {
      const cached = await fetch(cachedUrl, { method: "HEAD" });
      if (cached.ok) return cachedUrl;
    }

    const response = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contentId, learningLanguage }),
    });
    if (!response.ok) {
      const payload: unknown = await response.json().catch(() => null);
      const message =
        payload &&
        typeof payload === "object" &&
        "error" in payload &&
        typeof payload.error === "string"
          ? payload.error
          : errorLabel;
      throw new Error(message);
    }

    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);
    objectUrlRef.current = objectUrl;
    return objectUrl;
  }

  async function play() {
    if (state === "loading") return;
    if (state === "playing") {
      releaseAudio();
      setState("idle");
      return;
    }

    window.dispatchEvent(new Event("apni-boli:stop-audio"));
    setError("");
    setState("loading");

    try {
      const url = await sourceUrl();
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onended = () => setState("idle");
      await audio.play();
      setState("playing");
    } catch (caught) {
      releaseAudio();
      setState("error");
      setError(caught instanceof Error && caught.message ? caught.message : errorLabel);
    }
  }

  const visibleLabel = state === "loading" ? busyLabel : state === "playing" ? playingLabel : label;

  return (
    <div className="audio-control">
      <button
        type="button"
        className={`audio-button ${state === "playing" ? "audio-button--playing" : ""}`}
        onClick={() => void play()}
        aria-pressed={state === "playing"}
        aria-busy={state === "loading"}
      >
        <span className="audio-button-icon" aria-hidden="true">
          {state === "playing" ? "■" : "▶"}
        </span>
        <span>{visibleLabel}</span>
      </button>
      {state === "error" && (
        <p className="audio-button-error" role="alert">
          {error || errorLabel}
        </p>
      )}
    </div>
  );
}
