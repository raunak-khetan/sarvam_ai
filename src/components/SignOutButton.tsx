"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { saveLearnerProfile } from "@/lib/learner";
import { hydrateProgress } from "@/lib/progress";

export default function SignOutButton({ className = "account-signout" }: { className?: string }) {
  const router = useRouter();
  async function signOut() {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
    } finally {
      saveLearnerProfile(null);
      hydrateProgress(null);
      window.localStorage.removeItem("apni-boli:account-owner");
      window.dispatchEvent(new Event("apni-boli:auth-changed"));
      router.replace("/auth");
    }
  }
  return <button className={className} type="button" onClick={() => void signOut()}>Sign out</button>;
}
