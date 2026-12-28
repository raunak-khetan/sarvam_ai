export const learningLanguages = [
  { code: "gu-IN", name: "Gujarati", nativeName: "ગુજરાતી" },
  { code: "hi-IN", name: "Hindi", nativeName: "हिन्दी" },
  { code: "bn-IN", name: "Bengali", nativeName: "বাংলা" },
  { code: "kn-IN", name: "Kannada", nativeName: "ಕನ್ನಡ" },
  { code: "ml-IN", name: "Malayalam", nativeName: "മലയാളം" },
  { code: "mr-IN", name: "Marathi", nativeName: "मराठी" },
  { code: "od-IN", name: "Odia", nativeName: "ଓଡ଼ିଆ" },
  { code: "pa-IN", name: "Punjabi", nativeName: "ਪੰਜਾਬੀ" },
  { code: "ta-IN", name: "Tamil", nativeName: "தமிழ்" },
  { code: "te-IN", name: "Telugu", nativeName: "తెలుగు" },
  { code: "en-IN", name: "English", nativeName: "English" },
] as const;

export type LearningLanguage = (typeof learningLanguages)[number]["code"];

export function getLearningLanguage(value: unknown) {
  return learningLanguages.find((language) => language.code === value) ?? null;
}

export function normalizeLearningLanguage(value: unknown): LearningLanguage | null {
  if (value === "gu") return "gu-IN";
  return getLearningLanguage(value)?.code ?? null;
}

const v3FemaleSpeakers: Record<LearningLanguage, string> = {
  "gu-IN": "ritu",
  "hi-IN": "priya",
  "bn-IN": "roopa",
  "kn-IN": "ishita",
  "ml-IN": "pooja",
  "mr-IN": "ritu",
  "od-IN": "pooja",
  "pa-IN": "roopa",
  "ta-IN": "ritu",
  "te-IN": "priya",
  "en-IN": "ishita",
};

export function getTtsSpeaker(language: LearningLanguage, model: string, configuredSpeaker?: string): string {
  if (configuredSpeaker?.trim()) return configuredSpeaker.trim();
  return model === "bulbul:v3" ? v3FemaleSpeakers[language] : "shubh_enhi_ads";
}
