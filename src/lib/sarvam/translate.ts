import "next/dist/compiled/server-only";
import { sarvamFetch } from "@/lib/sarvam/client";
import type { LearningLanguage } from "@/lib/languages";

const translationCache = new Map<string, string>();
const CACHE_LIMIT = 500;

function readTranslatedText(value: unknown): string | null {
  if (!value || typeof value !== "object" || !("translated_text" in value)) return null;
  return typeof value.translated_text === "string" ? value.translated_text : null;
}

export async function translateText(
  input: string,
  sourceLanguage: LearningLanguage,
  targetLanguage: LearningLanguage,
  model: "mayura:v1" | "sarvam-translate:v1" = "mayura:v1",
): Promise<string> {
  if (sourceLanguage === targetLanguage) return input;
  if (input.length > 1000) throw new Error("Translation chunks must be at most 1,000 characters.");
  const response = await sarvamFetch("/translate", {
    method: "POST",
    body: JSON.stringify({
      input,
      source_language_code: sourceLanguage,
      target_language_code: targetLanguage,
      model,
      ...(model === "mayura:v1" ? { mode: "modern-colloquial", speaker_gender: "Female" } : {}),
    }),
  });
  const payload: unknown = await response.json();
  const translated = readTranslatedText(payload);
  if (translated === null) throw new Error("Translation was empty.");
  return translated;
}

function splitForTranslation(text: string): string[] {
  const chunks: string[] = [];
  for (const paragraph of text.split(/\n\n+/)) {
    const trimmed = paragraph.trim();
    if (!trimmed) continue;
    if (trimmed.length <= 1000) {
      chunks.push(trimmed);
      continue;
    }
    let remaining = trimmed;
    while (remaining.length > 1000) {
      let splitAt = remaining.lastIndexOf(" ", 1000);
      if (splitAt < 500) splitAt = 1000;
      chunks.push(remaining.slice(0, splitAt).trim());
      remaining = remaining.slice(splitAt).trim();
    }
    if (remaining) chunks.push(remaining);
  }
  return chunks;
}

export async function translateLongText(
  text: string,
  sourceLanguage: LearningLanguage,
  targetLanguage: LearningLanguage,
): Promise<string> {
  if (sourceLanguage === targetLanguage) return text;
  const cacheKey = `${sourceLanguage}:${targetLanguage}:${text}`;
  const cached = translationCache.get(cacheKey);
  if (cached) return cached;
  const chunks = splitForTranslation(text);
  const translated = await Promise.all(chunks.map(async (chunk) => {
    if (sourceLanguage !== "en-IN" && targetLanguage !== "en-IN") {
      return translateText(chunk, sourceLanguage, targetLanguage, "sarvam-translate:v1");
    }
    return translateText(chunk, sourceLanguage, targetLanguage);
  }));
  const result = translated.join("\n\n");
  if (targetLanguage === "pa-IN" && !/\p{Script=Gurmukhi}/u.test(result)) {
    throw new Error("Punjabi translation did not use Gurmukhi script.");
  }
  translationCache.set(cacheKey, result);
  if (translationCache.size > CACHE_LIMIT) {
    const firstKey = translationCache.keys().next().value;
    if (firstKey) translationCache.delete(firstKey);
  }
  return result;
}
