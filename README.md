# Apni Boli — Heritage Language Learning

> **Learn the language of home. Speak the language of your roots.**

Apni Boli is a web-based, AI-assisted heritage-language learning experience for children and young people who are growing up with less access to the language spoken by their family and community. It helps learners reconnect with their people, culture, and roots through stories and speaking practice.

The product is designed as a platform for learning native and heritage languages, not as a Gujarati-only product or a generic language-learning app. Learners can choose Gujarati, Hindi, Bengali, Kannada, Malayalam, Marathi, Odia, Punjabi, Tamil, Telugu, or English. Gujarati is the first authored journey; the existing stories and levels can be translated into the learner's selected language as clearly labeled drafts until a fluent speaker reviews them. Story narration, speech recognition, speech output, and answer evaluation follow the selected learning language. English or Hindi remains the support language for explanations in this demo.

This README describes the product, website flow, features, model responsibilities, architecture, and implementation expectations. Use it as the project source of truth while building the application.

---

## 1. Product Goals

### Core problem

Many children growing up in a language different from the one spoken by their family are gradually losing the ability to speak their heritage language. They may understand a few words but struggle to have a conversation with grandparents or community members.

### Product solution

Apni Boli helps learners reconnect with a heritage language through:

1. **A culturally grounded guide** — for the first Gujarati journey, a warm, patient AI grandmother and conversation partner.
2. **Story Boards from Our Roots** — replayable, illustrated folk-story-inspired tales connect Gujarati with family moments, traditions, and values.
3. **Tell it back** — after listening, the learner retells the story in Gujarati. AI checks whether the main idea fits the story and gives gentle feedback without grading accent or exact wording.
4. **Say what matters** — learners write a short thought in English or Hindi, hear it translated and spoken in their chosen learning language, then say it back for a gentle meaning check.

### Product principles

- Prioritize spoken, everyday language over formal grammar lessons.
- Keep lessons short, friendly, and confidence-building.
- Teach phrases in context rather than isolated vocabulary lists.
- Do not shame learners for mistakes or accents.
- Accept semantically correct responses even if they differ from the expected exact sentence.
- Use verified lesson content for teaching; AI can personalize the interaction but should not freely invent language-learning material without checks.
- Mark machine-translated lesson content as a draft until a fluent speaker reviews it.

---

## 2. MVP Scope

Build only the following for the first version:

- One Gujarati AI grandmother character
- Learner onboarding and a basic learning-level choice
- A home/dashboard screen with story progress
- A personal phrase practice space for learner-chosen thoughts
- Three short Gujarati cultural stories
- Three to five target phrases per story
- Gujarati audio playback for the grandmother's narration and prompts
- English or Hindi explanations, based on the learner's selected support language
- Microphone-based speaking challenges
- Speech transcription and response evaluation
- Gentle hints, correction, and retry
- Story completion and next-story unlocking
- Basic progress tracking

### Explicitly out of scope for the MVP

Do not add these unless requested later:

- Leaderboards or competitive rankings
- Social feeds or chat between learners
- Multiple AI characters
- Authored, reviewed story collections for every selected language (non-Gujarati content is currently translated draft material)
- Complex grammar courses
- Large reward economy or virtual shop
- Parent dashboards with extensive analytics
- Open-ended AI-generated stories with no content review
- A generic chatbot as the main interface

---

## 3. Core Features

### 3.1 AI Grandmother

A friendly, patient, culturally warm Gujarati-speaking grandmother character acts as the tutor throughout the experience.

She should:

- Welcome the learner
- Introduce and narrate stories
- Explain new phrases in the learner's support language
- Ask short questions in Gujarati
- Encourage the learner to speak
- Give gentle corrections and hints
- Celebrate progress
- Keep the learner's level and previous progress in mind

The character should feel like a supportive family member, not a strict teacher or a generic assistant.

**AI behavior requirements:**

- Keep responses short and suitable for children.
- Use simple, everyday Gujarati appropriate to the lesson level.
- Do not introduce words or grammar outside the lesson without explaining them.
- Avoid making up Gujarati phrases when the lesson phrase bank provides the correct wording.
- If unsure about a translation or expression, use verified lesson content or ask for clarification instead of confidently inventing it.
- Never mock the learner's pronunciation or language ability.

### 3.2 Stories from Our Roots

Stories teach Gujarati through relatable cultural and family situations.

Possible first stories:

1. **Uttarayan / Kite Festival** — kites, kite string, going outside, inviting someone to play.
2. **Family Dinner** — food, asking for something, saying you are hungry, thanking family.
3. **Visiting Dadi** — greetings, asking how someone is, talking about school or daily life.

Each story board should contain:

- Story title and short description
- A culturally appropriate illustration or visual
- A replayable Gujarati narration with a support-language summary
- A support-language explanation
- A visual story card and a spoken-retelling prompt
- AI feedback based on story meaning
- Optional phrase practice drawn from the story
- A visible review state until a fluent speaker approves new Gujarati narration

Keep tales rich enough to remember but short enough to finish in a few minutes. Present one featured story board at a time, with replay always available. Phrase drills can support a story, but should not replace the story and retelling loop.

### 3.3 Speak to Unlock

The learner can speak to retell a story and receive feedback on whether the retelling matches its events and meaning.

Flow:

1. The grandmother asks a simple question or gives a speaking prompt.
2. The learner taps the microphone and speaks.
3. The app records the audio and sends it to Saaras v4.
4. Saaras returns a transcript, subject to the API's supported output and configuration.
5. The story evaluator compares the transcript with the story events and central idea.
6. The learner hears whether the retelling fits, with encouragement to replay and try again if it missed the story.
7. Keep the transcript available for the learner to review or edit before evaluation.

Do not require exact sentence matching. Accept short retellings that accurately mention a central event or idea. Ignore accent and small grammar slips.

### 3.4 Learning Progress

Keep progress simple:

- Stories completed
- Phrases practiced
- Challenges passed
- Current lesson/story
- Optional attempt count for each challenge

Progress should be used to resume the learner's journey and choose suitable practice—not to shame or rank them.

---

## 4. Website Flow and Pages

### Page 1: Welcome / Landing

Purpose: explain the product quickly and invite the learner to begin.

Content:
- Apni Boli logo/name and a platform-level message about reconnecting with the language of home
- Tagline: “Learn the language of home. Speak the language of your roots.”
- Clear indication that Gujarati is the first learning journey
- Main CTA: **Start Learning**
- Small preview of a culturally grounded guide or Gujarati story

CTA navigates to onboarding.

### Page 2: Onboarding

Purpose: personalize the learner's first experience without a long setup.

Inputs:
- Learner display name or nickname (optional)
- Learning language: Gujarati, Hindi, Bengali, Kannada, Malayalam, Marathi, Odia, Punjabi, Tamil, Telugu, or English
- Support language: English or Hindi
- Learning level:
  - **Beginner:** I know very little of this language.
  - **I understand some, but I struggle to speak.**

Do not ask for unnecessary personal data. For a child-focused product, avoid collecting full name, birth date, address, or other sensitive information in the MVP.

The learner profile and progress are stored in Supabase under the signed-in account. The learning-language choice controls lesson text, speech language, and response evaluation. Existing non-Gujarati stories and level prompts are generated as translation drafts and remain labeled for review. Navigation and support explanations currently use English or Hindi.

New accounts complete profile setup once. Returning accounts load their saved profile and continue directly to their journey.

### Account setup

Configure `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from the Supabase project in `.env.local`, then apply `supabase/migrations/20261227000000_learner_accounts.sql` in the Supabase SQL editor. The migration creates learner profile and progress tables with row-level security policies that limit access to the signed-in learner's own rows. The browser key is publishable; do not put a Supabase secret or service-role key in the app.

### Page 3: Home / Learning Journey

Purpose: show the next activity and progress.

The home page also links to **Say what matters**, a personal phrase flow that translates user-written English or Hindi into the learning language, plays it with speech synthesis, transcribes the learner's repeat, and evaluates whether the meaning fits. Phrase text is limited to 300 characters; uploaded audio is temporary and not stored.

Elements:
- Grandmother greeting personalized with nickname if provided
- “Continue your story” primary CTA
- Story cards or a simple path showing:
  - Story 1: available
  - Story 2: locked until Story 1 is complete
  - Story 3: locked until Story 2 is complete
- Small progress summary
- Avoid clutter and complex gamification

Selecting the current available story opens the story introduction.

### Page 4: Story Introduction

Purpose: set the context and motivate the learner.

Elements:
- Story title, illustration, and short description
- Grandmother's Gujarati introduction audio
- Support-language explanation
- “Start Story” CTA

Navigates to the lesson/story player.

### Page 5: Story Player / Phrase Learning

Purpose: make the story the main learning experience, then invite a spoken retelling.

Elements:
- A warm illustrated story board with the complete Gujarati tale
- Replayable narration and support-language story context
- A visible fluent-speaker review state for draft content
- A longer microphone recording so the learner can retell the story
- Gujarati transcript the learner can review or edit
- Kind AI feedback on whether the retelling fits the story
- Optional phrase practice as a supporting activity

Optional phrase practice can include:
- Gujarati phrase in Gujarati script
- Optional transliteration if useful for beginners
- Support-language meaning
- Play-audio button
- Short contextual explanation from Dadi
- “I’m ready to practice” CTA

The learner progresses through the small phrase set and then enters the speaking challenge.

### Page 6: Speak to Unlock Challenge

Purpose: verify that the learner can use the phrase in a simple context.

Elements:
- Grandmother's prompt in Gujarati
- Support-language hint when needed
- Play prompt again button
- Microphone button with clear recording state
- Transcript display after speech recognition (optional, useful for feedback)
- Evaluation state:
  - Success
  - Try again / hint
  - Couldn't understand — replay and retry

After the challenge is passed, navigate to the next challenge or story completion screen.

### Page 7: Story Complete

Purpose: celebrate learning and make progress visible.

Elements:
- Dadi congratulates the learner
- Show phrases learned in this story
- “Replay Story” option
- “Continue to Next Story” CTA, if available
- “Back to Learning Journey” CTA

Completing a story saves progress and unlocks the next story.

### Page 8: Basic Progress / Journey

Can be integrated into the home screen rather than a separate page.

Show:
- Completed stories
- Current story
- Phrases practiced
- Next available story

Keep progress visual, positive, and simple.

---

## 5. Sarvam Model Usage

Use models only where they add clear value. Gujarati appears in the language coverage provided for Bulbul v4 Pro, Mayura, Saaras v4, Sarvam Translate, and Sarvam Vision. Validate the exact endpoint, request/response format, and quality before relying on it in production.

**Bulbul Pro integration note:** Use the Bulbul v4 Pro model available in your hackathon account/dashboard. Sarvam’s public API documentation currently describes Bulbul v4 Flash and v3, but not a public Pro model ID; therefore, do not guess the API `model` value. Confirm the exact Pro model identifier, endpoint, voice/speaker options, and API contract from the hackathon’s Pro documentation or dashboard before implementing the TTS service. Keep the model ID configurable in a server-side environment variable so it can be changed without editing application logic.

### Model responsibilities

| Model | Responsibility in Apni Boli | Use it for | Do not use it for |
|---|---|---|---|
| **Sarvam 105B** | Lesson orchestration and tutor reasoning | Generate short tutor dialogue from verified lesson content, select a hint, explain a phrase, evaluate learning context, produce structured lesson responses | Unchecked creation of authoritative Gujarati phrase content; direct speech recognition or audio synthesis |
| **Mayura** | Conversational translation / natural conversational phrasing | Translate or adapt short explanations and conversational text between Gujarati and the learner's support language when appropriate | Evaluating the learner's pronunciation or replacing verified phrase content without review |
| **Bulbul v4 Pro** | Gujarati voice output | Narrate stories, speak phrases, read prompts, deliver tutor feedback aloud | Transcribing the learner's microphone audio |
| **Saaras v4** | Speech-to-text | Transcribe the learner's spoken Gujarati response for evaluation | Deciding whether the learner passed a lesson by itself |
| **Sarvam Translate** | Formal translation fallback / content support | Translate lesson explanations or source material where a formal translation is useful; help prepare content for review | Main conversational tutor voice or speech generation |
| **Sarvam Vision** | Optional document ingestion | Later, extract text from scanned Gujarati learning material, worksheets, or books to help prepare lesson content | Core MVP lesson flow; it is not required for stories authored and reviewed directly |

### Recommended runtime flow

```text
Verified lesson/story content
          |
          v
Sarvam 105B tutor orchestration
          |
          +----> Mayura (only if translation/adaptation is needed)
          |
          v
Bulbul v4 Pro
          |
          v
Play Gujarati audio for learner

Learner speaks Gujarati
          |
          v
Record microphone audio
          |
          v
Saaras v4 speech-to-text
          |
          v
Sarvam 105B / evaluation logic
          |
          v
Correct / Hint / Retry
          |
          v
Save challenge and story progress
```

### Important implementation note

Do not call every model for every interaction. Use the simplest reliable pipeline:

- For fixed, reviewed Gujarati phrases, use stored text and generate/cache audio with Bulbul.
- Use 105B to personalize short tutor dialogue, explanations, and feedback based on structured lesson data.
- Use Mayura or Sarvam Translate only when translation is actually needed.
- Use Saaras for learner speech transcription.
- Use deterministic application logic for story unlocking and progress saving.

This keeps the experience faster, easier to debug, and less expensive.

---

## 6. Lesson Content Format

Store lesson content in structured JSON or a database. The AI should receive lesson content as context rather than inventing target phrases.

Example lesson structure:

```json
{
  "id": "gu-uttarayan-01",
  "language": "gu-IN",
  "title": "Uttarayan: Let's Fly a Kite",
  "description": "Learn simple Gujarati phrases while getting ready to fly a kite.",
  "level": "beginner",
  "story": {
    "gujarati": "આજે આપણે પતંગ ઉડાડવા જઈશું!",
    "supportText": "Today we are going to fly kites.",
    "audioKey": "stories/uttarayan-intro"
  },
  "phrases": [
    {
      "id": "phrase-1",
      "gujarati": "પતંગ",
      "transliteration": "patang",
      "meaning": "kite",
      "usage": "આ પતંગ છે.",
      "usageMeaning": "This is a kite."
    },
    {
      "id": "phrase-2",
      "gujarati": "દોરી",
      "transliteration": "dori",
      "meaning": "kite string",
      "usage": "આ પતંગની દોરી છે.",
      "usageMeaning": "This is the kite string."
    },
    {
      "id": "phrase-3",
      "gujarati": "ચાલ, જઈએ",
      "transliteration": "chal, jaiye",
      "meaning": "Come, let's go",
      "usage": "ચાલ, પતંગ ઉડાડવા જઈએ.",
      "usageMeaning": "Come, let's go fly a kite."
    }
  ],
  "challenges": [
    {
      "id": "challenge-1",
      "promptGujarati": "પતંગને અંગ્રેજીમાં શું કહે છે?",
      "promptMeaning": "What is 'kite' in Gujarati?",
      "expectedMeaning": "The learner says પતંગ / patang",
      "acceptedAnswers": ["પતંગ", "patang"],
      "targetPhraseIds": ["phrase-1"],
      "hint": "It starts with the sound 'pa'.",
      "completionRule": "meaning_match"
    }
  ],
  "nextLessonId": "gu-family-dinner-01"
}
```

This is an illustrative schema. Gujarati wording and translations must be reviewed by a fluent Gujarati speaker before the lesson is published. Do not treat sample phrases in this README as a complete validated curriculum.

---

## 7. Speaking Evaluation

Use a two-stage approach.

### Stage A: Speech transcription

Saaras v4 receives the learner's audio and returns text.

Handle:
- Empty or very short recordings
- Background noise
- Unsupported or unclear speech
- Gujarati script and any supported transliteration behavior
- API failures and timeouts

### Stage B: Meaning and lesson-goal evaluation

Pass the transcript, prompt, target phrase, accepted alternatives, and lesson context to the evaluator.

The evaluator should return structured data such as:

```json
{
  "result": "retry",
  "meaningMatched": false,
  "transcript": "ચાલ જઈએ",
  "feedbackGujarati": "સરસ પ્રયાસ!",
  "feedbackSupportText": "Good try! Let's say the full phrase together.",
  "hint": "Try adding પતંગ ઉડાડવા.",
  "nextAction": "replay_and_retry"
}
```

Allowed `result` values:
- `pass`
- `retry`
- `needs_help`

The app, not the model, should enforce story unlock rules.

### Evaluation principles

- Meaning is more important than exact wording.
- Accept reviewed alternative answers.
- Do not claim to measure accent or pronunciation accurately unless a validated method is implemented.
- Give only one correction at a time.
- Let the learner replay and retry without penalty.
- If the transcript is uncertain, ask the learner to repeat instead of marking them wrong.

---

## 8. Suggested Technical Architecture

The product can grow across heritage languages while keeping each language's learning pipeline and verified content distinct. The Gujarati MVP uses the following stack:

- **Frontend:** Next.js App Router with React and TypeScript at the repository root
- **UI:** Tailwind CSS configured in the frontend, with responsive components and a warm, storybook-inspired design
- **Backend:** Next.js Route Handlers for secure server-side requests in the MVP
- **Database:** Supabase / PostgreSQL, or a simple local data store for an early prototype
- **Audio:** Browser microphone capture and audio playback
- **AI integration:** Server-side Sarvam API calls
- **Authentication:** Optional for the hackathon demo; if included, use a safe, minimal child-friendly flow

### Architecture overview

```text
Browser / Web App
  |
  +-- Welcome and onboarding
  +-- Learning journey
  +-- Story player
  +-- Microphone and audio playback
  +-- Progress UI
  |
  v
Application Backend
  |
  +-- Lesson content service
  +-- Tutor orchestration service
  +-- Speech transcription service
  +-- Response evaluation service
  +-- Progress and unlock service
  |
  +-- Sarvam 105B
  +-- Mayura
  +-- Bulbul v4 Pro
  +-- Saaras v4
  +-- Sarvam Translate (optional)
  +-- Sarvam Vision (future optional ingestion)
  |
  v
Database / Lesson Content
  +-- Learner preferences
  +-- Stories and phrase bank
  +-- Challenge definitions
  +-- Progress and completion
  +-- Audio cache references
```

### API key safety

- Never expose Sarvam API keys in frontend code.
- Call Sarvam endpoints from server-side routes/services.
- Store keys in environment variables.
- Do not commit `.env` files.
- Add safe error handling and avoid logging raw child audio or unnecessary personal information.

---

## 9. Suggested Data Entities

### Learner

- `id`
- `nickname` (optional)
- `supportLanguage` (`en` or `hi`)
- `gujaratiLevel` (`beginner` or `understands_but_cannot_speak`)
- `createdAt`

### Story

- `id`
- `title`
- `description`
- `languageCode`
- `level`
- `content`
- `order`
- `published`

### Phrase

- `id`
- `storyId`
- `gujaratiText`
- `transliteration`
- `supportMeaning`
- `usageExample`
- `usageMeaning`
- `audioKey`

### Challenge

- `id`
- `storyId`
- `promptGujarati`
- `promptSupportText`
- `targetPhraseIds`
- `acceptedAnswers`
- `hint`
- `completionRule`

### Learner Progress

- `learnerId`
- `storyId`
- `challengeId`
- `status`
- `attemptCount`
- `completedAt`

Keep stored learner data minimal. For a child-focused app, privacy and appropriate guardian consent should be considered before collecting or retaining personal information or audio.

---

## 10. UI / UX Design Direction

Visual mood:
- Warm, friendly, family-oriented
- Gujarati cultural details used respectfully
- Storybook illustrations
- Clean modern web UI, not a cluttered classroom dashboard
- Large readable Gujarati text
- Clear audio playback and microphone controls
- Strong visual feedback for listening, recording, processing, success, and retry

Suggested colors:
- Warm cream background
- Deep indigo or plum for main surfaces
- Saffron/orange accent
- Muted green for successful completion

The grandmother should be a consistent visual and conversational presence across the app.

### Accessibility and usability

- Make audio controls easy to tap.
- Show recording status clearly.
- Provide text alongside audio.
- Allow replay of prompts and phrases.
- Do not rely on color alone for success/failure states.
- Keep instructions simple and age-appropriate.

---

## 11. Error and Loading States

Implement these states for audio and AI interactions:

- `idle`
- `recording`
- `uploading`
- `transcribing`
- `evaluating`
- `success`
- `retry`
- `error`

If an API call fails:
- Show a friendly message.
- Allow retry.
- Do not lose the current lesson or phrase.
- Provide replay or text-based fallback where possible.

If microphone permission is denied:
- Explain how to enable it.
- Offer phrase playback and a demo mode if the hackathon environment needs a fallback.

---

## 12. MVP Acceptance Criteria

The MVP is ready for demo when:

- A learner can enter the app and choose a support language and Gujarati level.
- The home screen shows the learning journey and current story.
- The learner can open and listen to a story in Gujarati.
- The learner can see and hear the target phrases with meanings.
- The learner can record a Gujarati speaking attempt.
- Saaras v4 transcription is integrated server-side.
- The evaluator can return pass, retry, or needs-help feedback.
- A successful challenge advances the learner.
- Completing a story unlocks the next story.
- Progress persists for the learner or current demo session.
- The app handles microphone denial, unclear speech, and API errors gracefully.
- No API key is exposed in browser code.
- All Gujarati teaching content used in the demo has been reviewed by a fluent speaker.

---

## 13. Hackathon Demo Script

A short demo should show the product's unique value, not every screen.

1. Open Apni Boli and choose Gujarati.
2. Select Beginner.
3. Meet Dadi and open the Uttarayan story.
4. Dadi narrates a short Gujarati scene.
5. The app teaches three useful phrases with meanings.
6. Dadi asks the learner a simple question in Gujarati.
7. The learner speaks into the microphone.
8. Saaras transcribes the attempt.
9. The evaluator accepts the meaning or gives a gentle hint.
10. The learner succeeds and Dadi celebrates.
11. The next story unlocks.

**Demo message:** Apni Boli doesn't just translate Gujarati. It helps a new generation learn to speak the language of their family through stories, practice, and an emotionally familiar AI tutor.

---

## 14. Development Order

Build in this order:

1. Create the responsive website shell and navigation.
2. Add onboarding and learner preferences.
3. Add the learning journey with locked/unlocked story states.
4. Add static, verified Gujarati story and phrase content.
5. Build the story player and phrase-learning UI.
6. Integrate Bulbul v4 Pro for Gujarati audio.
7. Add microphone recording and Saaras v4 transcription.
8. Add the evaluator and structured feedback.
9. Add story completion and progress persistence.
10. Integrate 105B tutor orchestration for contextual dialogue and hints.
11. Add Mayura or Sarvam Translate only where needed.
12. Test with fluent Gujarati speakers and beginner learners.
13. Polish loading states, retry handling, and the demo journey.

Do not start by building a generic AI chat interface. The story and speaking loop are the product.

---

## 15. Product Summary

**Apni Boli is a heritage-language learning platform helping the next generation reconnect with the language of home.**

The first learning journey is Gujarati: a warm AI grandmother guides learners through culturally familiar stories, teaches useful everyday phrases, and invites them to speak to unlock the next step. The platform can grow to other heritage languages as their reviewed content and learning pipelines are validated.

The app uses:
- **105B** for tutor reasoning and lesson orchestration
- **Mayura** for conversational translation/adaptation when needed
- **Bulbul v4 Pro** for Gujarati narration and tutor voice
- **Saaras v4** for learner speech transcription
- **Sarvam Translate** for optional translation/content preparation
- **Sarvam Vision** as a future optional way to ingest learning materials

The MVP is one language, one character, three stories, and one memorable learning loop: **listen → understand → speak → unlock**.

## Run locally

Install dependencies and start the Next.js app from the repository root:

```bash
npm install
npm run dev
```

Open http://localhost:3000. To validate the app, run `npm run lint` and `npm run build`. Sarvam credentials belong in the root `.env.local` and must stay server-side. The `/sarvam-test` route is disabled in production.

