import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

function safeNextPath(value: string | null): string {
  if (value && /^\/(?:practice|journey|levels(?:\/\d+)?|story\/[a-z0-9-]+)$/.test(value)) return value;
  return "/onboarding";
}

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const nextPath = safeNextPath(request.nextUrl.searchParams.get("next"));
  if (!code) return NextResponse.redirect(new URL("/auth?error=confirmation", request.url));
  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) return NextResponse.redirect(new URL("/auth?error=confirmation", request.url));
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.redirect(new URL("/auth?error=confirmation", request.url));
    const { data: profile } = await supabase.from("learner_profiles").select("user_id").eq("user_id", user.id).maybeSingle();
    return NextResponse.redirect(new URL(profile ? nextPath : "/onboarding", request.url));
  } catch {
    return NextResponse.redirect(new URL("/auth?error=configuration", request.url));
  }
}
