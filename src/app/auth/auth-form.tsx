"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

type AuthMode = "signin" | "signup";

function nextPath(): string {
  if (typeof window === "undefined") return "/journey";
  const requested = new URLSearchParams(window.location.search).get("next");
  return requested && /^\/(?:practice|journey|levels(?:\/\d+)?|story\/[a-z0-9-]+)$/.test(requested) ? requested : "/journey";
}

export default function AuthForm({ initialMode }: { initialMode: AuthMode }) {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const configured = isSupabaseConfigured();

  useEffect(() => {
    if (!configured) return;
    let active = true;
    fetch("/api/account/bootstrap", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) return null;
        return await response.json() as { profile?: unknown };
      })
      .then((data) => {
        if (!active || !data) return;
        const hasProfile = Boolean(data.profile);
        router.replace(hasProfile ? nextPath() : "/onboarding");
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, [configured, router]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const supabase = createClient();
      if (mode === "signup") {
        const redirectTo = new URL(`/auth/callback?next=${encodeURIComponent(nextPath())}`, window.location.origin).toString();
        const { data, error: signUpError } = await supabase.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: redirectTo } });
        if (signUpError) throw signUpError;
        if (!data.session) {
          setMessage("Check your email for a confirmation link. Once you confirm, we’ll help you set up your learner profile.");
          return;
        }
        window.dispatchEvent(new Event("apni-boli:auth-changed"));
        router.push("/onboarding");
        return;
      }
      const { error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (signInError) throw signInError;
      window.dispatchEvent(new Event("apni-boli:auth-changed"));
      const response = await fetch("/api/account/bootstrap", { cache: "no-store" });
      const data: unknown = await response.json().catch(() => null);
      if (response.ok && data && typeof data === "object" && "profile" in data && data.profile) router.push(nextPath());
      else router.push("/onboarding");
    } catch (caught) {
      const detail = caught instanceof Error ? caught.message : "Please try again.";
      setError(detail.toLowerCase().includes("invalid login") ? "That email and password did not match. Try again or create an account." : detail);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-shell">
      <header className="app-header">
        <Link className="wordmark app-wordmark" href="/" aria-label="Apni Boli home"><span className="wordmark-mark" aria-hidden="true">✳</span><span>apni boli</span></Link>
        <Link className="settings-link" href="/">Explore Apni Boli</Link>
      </header>
      <section className="auth-layout">
        <div className="auth-welcome">
          <p className="eyebrow">A little closer to home</p>
          <h1>Your journey<br />is waiting.</h1>
          <p>Sign in to pick up your stories, speaking levels, and the language you chose. New here? Create an account and make your profile once.</p>
          <div className="auth-dadi"><span className="auth-dadi-glow" /><Image src="/ai%20dadi.png" alt="Dadi welcomes you back" width={620} height={620} priority /><span className="auth-dadi-note">I saved your place <b>♡</b></span></div>
        </div>
        <div className="auth-card">
          <div className="auth-tabs" role="tablist" aria-label="Account options">
            <button type="button" role="tab" aria-selected={mode === "signin"} className={mode === "signin" ? "auth-tab auth-tab--active" : "auth-tab"} onClick={() => { setMode("signin"); setError(""); setMessage(""); }}>Sign in</button>
            <button type="button" role="tab" aria-selected={mode === "signup"} className={mode === "signup" ? "auth-tab auth-tab--active" : "auth-tab"} onClick={() => { setMode("signup"); setError(""); setMessage(""); }}>Create account</button>
          </div>
          <p className="eyebrow">{mode === "signin" ? "Welcome back" : "A new beginning"}</p>
          <h2>{mode === "signin" ? "Come on in." : "Let’s make your account."}</h2>
          {configured ? <form className="auth-form" onSubmit={(event) => void submit(event)}>
            <label className="field-label" htmlFor="account-email">Email</label>
            <input id="account-email" className="text-input" type="email" autoComplete="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} />
            <label className="field-label" htmlFor="account-password">Password</label>
            <input id="account-password" className="text-input" type="password" autoComplete={mode === "signin" ? "current-password" : "new-password"} minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} />
            {mode === "signup" && <p className="auth-hint">Use at least 8 characters. After you confirm your email, you’ll choose your learning language and preferences.</p>}
            {error && <p className="form-error" role="alert">{error}</p>}
            {message && <p className="auth-success" role="status">{message}</p>}
            <button className="button app-primary-button auth-submit" type="submit" disabled={busy}>{busy ? "One moment…" : mode === "signin" ? "Sign in and continue" : "Create account"}<span aria-hidden="true"> →</span></button>
          </form> : <div className="auth-setup-message" role="status"><strong>Account storage needs a connection.</strong><p>Add the Supabase project URL and publishable key from <code>.env.example</code>, then run the included learner-account migration. Your password and learner information will be handled by your connected account project.</p></div>}
          <p className="auth-footer-note">Your learner profile and progress are saved to your account, so you can return on another device.</p>
        </div>
      </section>
    </main>
  );
}
