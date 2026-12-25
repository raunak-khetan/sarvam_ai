"use client";

type MicButtonProps = {
  phase: "idle" | "recording" | "uploading" | "transcribing" | "error";
  label: string;
  secondsLeft?: number;
  disabled?: boolean;
  onPress: () => void;
};

export default function MicButton({ phase, label, secondsLeft, disabled, onPress }: MicButtonProps) {
  const recording = phase === "recording";
  const busy = phase === "uploading" || phase === "transcribing";

  return (
    <button
      type="button"
      className={`learn-mic ${recording ? "learn-mic--recording" : ""} ${busy ? "learn-mic--busy" : ""}`}
      onClick={onPress}
      disabled={disabled || busy}
      aria-pressed={recording}
      aria-busy={busy}
    >
      <span className="learn-mic-face" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="36" height="36" focusable="false">
          <path
            fill="currentColor"
            d="M12 15a3 3 0 0 0 3-3V6a3 3 0 1 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21H9v2h6v-2h-2v-2.08A7 7 0 0 0 19 12h-2z"
          />
        </svg>
        {recording && typeof secondsLeft === "number" && <span className="learn-mic-timer">{secondsLeft}</span>}
      </span>
      <span className="learn-mic-label">{label}</span>
    </button>
  );
}
