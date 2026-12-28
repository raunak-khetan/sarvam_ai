import { readFileSync } from "node:fs";
import { access, mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import familyDinner from "../src/content/family-dinner.json" with { type: "json" };
import uttarayan from "../src/content/uttarayan.json" with { type: "json" };
import visitingDadi from "../src/content/visiting-dadi.json" with { type: "json" };

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const audioDir = resolve(root, "public", "audio");

function loadEnv(fileName) {
  try {
    const contents = readFileSync(resolve(root, fileName), "utf8");
    for (const line of contents.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
      const eq = trimmed.indexOf("=");
      const key = trimmed.slice(0, eq).trim();
      let value = trimmed.slice(eq + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      if (!process.env[key]) process.env[key] = value;
    }
  } catch {
    // Missing env files are reported after both candidates are checked.
  }
}

function speakableLines(story) {
  const lines = [];
  const add = (contentId, text) => {
    const spoken = text.trim();
    if (!spoken) return;
    lines.push({ contentId, text: spoken, fileName: contentId.replace(/:/g, "-") });
  };

  add(`${story.id}:story`, story.narration?.gujarati ?? "");
  add(`${story.id}:intro`, story.intro.gujarati);
  for (const phrase of story.phrases) {
    add(`${story.id}:${phrase.id}`, phrase.gujarati);
    add(`${story.id}:${phrase.id}:usage`, phrase.usage);
  }
  for (const challenge of story.challenges ?? []) {
    add(`${story.id}:${challenge.id}`, challenge.promptGujarati);
  }
  return lines;
}

async function fileExists(filePath) {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function synthesize(text) {
  const apiKey = process.env.SARVAM_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("Set SARVAM_API_KEY in .env.local before generating audio.");
  }

  const body = JSON.stringify({
    text,
    language_code: "gu-IN",
    model: process.env.SARVAM_TTS_MODEL?.trim() || "bulbul:v3",
    speaker: process.env.SARVAM_TTS_SPEAKER?.trim() || "roopa",
    pace: 0.9,
    output_audio_codec: "mp3",
  });

  let lastStatus = 0;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const response = await fetch("https://api.sarvam.ai/text-to-speech", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-subscription-key": apiKey,
      },
      body,
      signal: AbortSignal.timeout(15_000),
    });
    lastStatus = response.status;
    if (response.ok) {
      const payload = await response.json();
      const raw = Array.isArray(payload.audios) ? payload.audios[0] : "";
      if (typeof raw !== "string" || !raw.trim()) {
        throw new Error("Sarvam returned no audio.");
      }
      const base64 = (raw.includes(",") ? raw.slice(raw.indexOf(",") + 1) : raw).replace(/\s/g, "");
      return Buffer.from(base64, "base64");
    }
    if (response.status !== 429 && response.status !== 503) break;
  }

  throw new Error(`Sarvam voice request failed (${lastStatus}).`);
}

loadEnv(".env.local");
loadEnv(".env");

const lines = [
  ...speakableLines(uttarayan),
  ...speakableLines(familyDinner),
  ...speakableLines(visitingDadi),
];
if (lines.length === 0) {
  console.error("No Gujarati lines are ready to speak.");
  process.exit(1);
}

await mkdir(audioDir, { recursive: true });
let failed = 0;

for (const line of lines) {
  const filePath = resolve(audioDir, `${line.fileName}.mp3`);
  if (await fileExists(filePath)) {
    console.log(`kept ${line.fileName}.mp3`);
    continue;
  }

  try {
    const audio = await synthesize(line.text);
    await writeFile(filePath, audio);
    console.log(`wrote ${line.fileName}.mp3`);
  } catch (error) {
    failed += 1;
    const message = error instanceof Error ? error.message : "Audio generation failed.";
    console.error(`${line.fileName}: ${message}`);
  }
}

if (failed > 0) process.exit(1);
