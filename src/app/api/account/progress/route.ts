import { NextResponse } from "next/server";
import { parseProgress } from "@/lib/progress";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Sign in before saving your progress." }, { status: 401 });
    const body: unknown = await request.json().catch(() => null);
    if (!body || typeof body !== "object" || !("progress" in body)) return NextResponse.json({ error: "Progress data is missing." }, { status: 400 });
    const progress = parseProgress(JSON.stringify(body.progress));
    const { error } = await supabase.from("learner_progress").upsert({ user_id: user.id, progress, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
    if (error) return NextResponse.json({ error: "Your progress could not be saved. Please try again." }, { status: 503 });
    return NextResponse.json({ saved: true });
  } catch {
    return NextResponse.json({ error: "Account storage is not configured yet." }, { status: 503 });
  }
}
