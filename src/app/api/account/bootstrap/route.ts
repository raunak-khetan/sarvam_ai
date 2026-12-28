import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: "Sign in to open your learner profile." }, { status: 401 });

    const [{ data: profile, error: profileError }, { data: progressRow, error: progressError }] = await Promise.all([
      supabase.from("learner_profiles").select("nickname, learning_language, support_language, learning_level").eq("user_id", user.id).maybeSingle(),
      supabase.from("learner_progress").select("progress").eq("user_id", user.id).maybeSingle(),
    ]);
    if (profileError || progressError) return NextResponse.json({ error: "Could not load your saved learning data." }, { status: 503 });

    return NextResponse.json({
      userId: user.id,
      profile: profile ? {
        nickname: profile.nickname ?? undefined,
        learningLanguage: profile.learning_language,
        supportLanguage: profile.support_language,
        level: profile.learning_level,
      } : null,
      progress: progressRow?.progress ?? { completedStories: [], passedChallenges: [], completedLevels: [], attempts: {} },
    }, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return NextResponse.json({ error: "Account storage is not configured yet." }, { status: 503 });
  }
}
