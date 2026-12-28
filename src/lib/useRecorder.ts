"use client";

import { useEffect, useRef, useState } from "react";

const DEFAULT_MAX_RECORDING_MS = 15_000;

export type RecorderStatus = "idle" | "recording" | "denied" | "unsupported" | "error";
export type RecorderStart = "started" | "denied" | "unsupported" | "error";

function preferredMimeType(): string {
  if (typeof MediaRecorder === "undefined") return "";
  const types = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"];
  return types.find((type) => MediaRecorder.isTypeSupported(type)) ?? "";
}

export function useRecorder(onClip: (blob: Blob | null) => void, maxRecordingMs = DEFAULT_MAX_RECORDING_MS) {
  const [status, setStatus] = useState<RecorderStatus>("idle");
  const [elapsedMs, setElapsedMs] = useState(0);
  const onClipRef = useRef(onClip);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const stoppingRef = useRef(false);
  const stopTimerRef = useRef<number | null>(null);
  const tickTimerRef = useRef<number | null>(null);

  useEffect(() => {
    onClipRef.current = onClip;
  }, [onClip]);

  useEffect(() => {
    return () => {
      if (stopTimerRef.current) window.clearTimeout(stopTimerRef.current);
      if (tickTimerRef.current) window.clearInterval(tickTimerRef.current);
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  function clearTimers() {
    if (stopTimerRef.current) window.clearTimeout(stopTimerRef.current);
    if (tickTimerRef.current) window.clearInterval(tickTimerRef.current);
    stopTimerRef.current = null;
    tickTimerRef.current = null;
  }

  function finishRecording() {
    const recorder = recorderRef.current;
    if (!recorder || recorder.state === "inactive" || stoppingRef.current) return;
    stoppingRef.current = true;
    clearTimers();
    recorder.stop();
  }

  async function start(): Promise<RecorderStart> {
    if (recorderRef.current?.state === "recording") return "started";
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setStatus("unsupported");
      return "unsupported";
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = preferredMimeType();
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      chunksRef.current = [];
      stoppingRef.current = false;
      streamRef.current = stream;
      recorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };

      recorder.onstop = () => {
        const recordedType = (recorder.mimeType || "audio/webm").split(";")[0] || "audio/webm";
        const blob = new Blob(chunksRef.current, { type: recordedType });
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        recorderRef.current = null;
        stoppingRef.current = false;
        setStatus("idle");
        setElapsedMs(0);
        onClipRef.current(blob.size > 0 ? blob : null);
      };

      recorder.start();
      setStatus("recording");
      setElapsedMs(0);
      const startedAt = Date.now();
      tickTimerRef.current = window.setInterval(() => {
        setElapsedMs(Date.now() - startedAt);
      }, 200);
      stopTimerRef.current = window.setTimeout(finishRecording, maxRecordingMs);
      return "started";
    } catch (error) {
      const name = error instanceof DOMException ? error.name : "";
      if (name === "NotAllowedError" || name === "PermissionDeniedError" || name === "SecurityError") {
        setStatus("denied");
        return "denied";
      }
      setStatus("error");
      return "error";
    }
  }

  return {
    status,
    secondsLeft: Math.max(0, Math.ceil((maxRecordingMs - elapsedMs) / 1000)),
    start,
    stop: finishRecording,
  };
}
