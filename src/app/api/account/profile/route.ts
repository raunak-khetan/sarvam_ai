import { NextResponse } from "next/server";
import { getLearningLanguage } from "@/lib/languages";
import { createClient } from "@/lib/supabase/server";
import type { LearnerLevel, SupportLanguage } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Sign in before saving your profile." }, { status: 401 });
    const body: unknown = await request.json().catch(() => null);
    if (!body || typeof body !== "object") return NextResponse.json({ error: "Choose your learning preferences first." }, { status: 400 });
    const payload = body as { nickname?: unknown; learningLanguage?: unknown; supportLanguage?: unknown; level?: unknown };
    const language = getLearningLanguage(payload.learningLanguage);
    const supportLanguage: SupportLanguage | null = payload.supportLanguage === "en" || payload.supportLanguage === "hi" ? payload.supportLanguage : null;
    const level: LearnerLevel | null = payload.level === "beginner" || payload.level === "understands" ? payload.level : null;
    const nickname = typeof payload.nickname === "string" ? payload.nickname.trim() : "";
    if (!language || !supportLanguage || !level || nickname.length > 30) {
      return NextResponse.json({ error: "One of those choices needs a quick check. Please try again." }, { status: 400 });
    }
    const { error } = await supabase.from("learner_profiles").upsert({
      user_id: user.id,
      nickname: nickname || null,
      learning_language: language.code,
      support_language: supportLanguage,
      learning_level: level,
      updated_at: new Date().toISOString(),
    }, { onConflict: "user_id" });
    if (error) return NextResponse.json({ error: "Your profile could not be saved. Please try again." }, { status: 503 });
    return NextResponse.json({ saved: true });
  } catch {
    return NextResponse.json({ error: "Account storage is not configured yet." }, { status: 503 });
  }
}
