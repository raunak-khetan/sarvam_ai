import { createBrowserClient } from "@supabase/ssr";
import { assertPublishableSupabaseKey, isSecretSupabaseKey } from "@/lib/supabase/keys";

export function isSupabaseConfigured(): boolean {
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && key && !isSecretSupabaseKey(key));
}

export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Supabase is not configured.");
  assertPublishableSupabaseKey(key);
  return createBrowserClient(url, key);
}
