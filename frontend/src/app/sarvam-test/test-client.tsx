"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

type TestResult = {
  model: string;
  reply: string;
  elapsedMs: number;
};

export default function SarvamTestClient() {
  const [prompt, setPrompt] = useState("Hello! Briefly introduce yourself.");
  const [result, setResult] = useState<TestResult | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setResult(null);
    setIsLoading(true);

    try {
      const response = await fetch("/api/sarvam/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      const body: unknown = await response.json();
      if (!response.ok) {
        const message =
          typeof body === "object" && body !== null && "error" in body && typeof body.error === "string"
            ? body.error
            : "The Sarvam test request failed.";
        setError(message);
        return;
      }

      if (
        typeof body !== "object" ||
        body === null ||
        !("model" in body) ||
        typeof body.model !== "string" ||
        !("reply" in body) ||
        typeof body.reply !== "string" ||
        !("elapsedMs" in body) ||
        typeof body.elapsedMs !== "number"
      ) {
        setError("The test route returned an unexpected response.");
        return;
      }

      setResult({
        model: body.model,
        reply: body.reply,
        elapsedMs: body.elapsedMs,
      });
    } catch {
      setError("Could not reach the local test route. Check that the frontend server is running.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="sarvam-test-shell">
      <header className="app-header sarvam-test-header">
        <Link className="wordmark app-wordmark" href="/" aria-label="Apni Boli home">
          <span className="wordmark-mark" aria-hidden="true">✳</span>
          <span>apni boli</span>
        </Link>
        <span className="app-header-note">Development test only</span>
      </header>

      <section className="sarvam-test-content" aria-labelledby="sarvam-test-title">
        <p className="eyebrow">Sarvam connection check</p>
        <h1 id="sarvam-test-title">Test a live model response.</h1>
        <p className="sarvam-test-description">
          Sends your prompt to Sarvam&apos;s <code>sarvam-105b-conversations</code> model through a
          server-side route. The API key is never sent to this page.
        </p>

        <form className="sarvam-test-form" onSubmit={handleSubmit}>
          <label className="field-label" htmlFor="sarvam-prompt">Test prompt</label>
          <textarea
            id="sarvam-prompt"
            className="sarvam-prompt-input"
            maxLength={500}
            rows={4}
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            required
          />
          <div className="sarvam-test-form-footer">
            <span>{prompt.length}/500 characters · one request per test</span>
            <button className="button app-primary-button" type="submit" disabled={isLoading || !prompt.trim()}>
              {isLoading ? "Waiting for Sarvam…" : "Send test request"}
            </button>
          </div>
        </form>

        {error && <p className="sarvam-test-error" role="alert">{error}</p>}

        {result && (
          <section className="sarvam-test-result" aria-live="polite">
            <div className="sarvam-result-meta">
              <span className="available-badge">Connected</span>
              <span>{result.model}</span>
              <span>{(result.elapsedMs / 1000).toFixed(1)}s</span>
            </div>
            <h2>Sarvam replied</h2>
            <p>{result.reply}</p>
          </section>
        )}

        <p className="sarvam-test-footnote">
          This test route is disabled outside development. Don&apos;t include personal or sensitive
          information in test prompts.
        </p>
      </section>
    </main>
  );
}
