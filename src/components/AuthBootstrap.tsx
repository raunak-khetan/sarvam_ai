"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import PageLoading from "@/components/PageLoading";
import { parseLearnerProfile, saveLearnerProfile } from "@/lib/learner";
import { hydrateProgress } from "@/lib/progress";

const OWNER_KEY = "apni-boli:account-owner";

function isAccountPage(pathname: string): boolean {
  return pathname === "/journey" || pathname === "/practice" || pathname.startsWith("/story/") || pathname === "/levels" || pathname.startsWith("/levels/");
}

function clearUserData() {
  saveLearnerProfile(null);
  hydrateProgress(null);
}

export default function AuthBootstrap({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const protectedPage = isAccountPage(pathname);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const reset = () => setReady(false);
    window.addEventListener("apni-boli:auth-changed", reset);
    return () => window.removeEventListener("apni-boli:auth-changed", reset);
  }, []);

  useEffect(() => {
    if (!protectedPage || ready) return;
    let active = true;
    fetch("/api/account/bootstrap", { cache: "no-store" })
      .then(async (response) => {
        const data: unknown = await response.json().catch(() => null);
        return { response, data };
      })
      .then(({ response, data }) => {
        if (!active) return;
        if (response.status === 401) {
          router.replace(`/auth?next=${encodeURIComponent(pathname)}`);
          return;
        }
        if (!response.ok || !data || typeof data !== "object" || !("userId" in data) || typeof data.userId !== "string") {
          router.replace(`/auth?next=${encodeURIComponent(pathname)}&error=configuration`);
          return;
        }
        const previousOwner = window.localStorage.getItem(OWNER_KEY);
        if (previousOwner && previousOwner !== data.userId) clearUserData();
        window.localStorage.setItem(OWNER_KEY, data.userId);
        const profile = "profile" in data && data.profile && typeof data.profile === "object"
          ? parseLearnerProfile(JSON.stringify(data.profile))
          : null;
        if (!profile) {
          saveLearnerProfile(null);
          hydrateProgress(null);
          router.replace("/onboarding");
          return;
        }
        saveLearnerProfile(profile);
        hydrateProgress("progress" in data ? JSON.stringify(data.progress) : null);
        setReady(true);
      })
      .catch(() => {
        if (active) router.replace(`/auth?next=${encodeURIComponent(pathname)}&error=network`);
      });
    return () => { active = false; };
  }, [pathname, protectedPage, ready, router]);

  if (protectedPage && !ready) return <PageLoading message="Loading your saved learning journey…" />;
  return children;
}
