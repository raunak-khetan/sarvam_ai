export function isSecretSupabaseKey(key: string): boolean {
  if (key.startsWith("sb_secret_")) return true;
  const parts = key.split(".");
  if (parts.length !== 3) return false;
  try {
    const payload = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const decoded = atob(payload.padEnd(Math.ceil(payload.length / 4) * 4, "="));
    const claims: unknown = JSON.parse(decoded);
    return Boolean(claims && typeof claims === "object" && "role" in claims && claims.role === "service_role");
  } catch {
    return false;
  }
}

export function assertPublishableSupabaseKey(key: string): void {
  if (isSecretSupabaseKey(key)) {
    throw new Error("A Supabase secret/service-role key cannot be used here. Use the project’s publishable key instead.");
  }
}
