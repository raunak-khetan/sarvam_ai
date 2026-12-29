# Apni Boli

Apni Boli is a language-learning app for children who have grown up hearing a family or community language but have forgotten it or never had the chance to speak it confidently. It helps them reconnect with their roots through familiar stories, playful speaking practice, and a supportive guide.

Learners can choose Gujarati, Hindi, Bengali, Kannada, Malayalam, Marathi, Odia, Punjabi, Tamil, Telugu, or English. English or Hindi can be used for explanations. Gujarati is the first authored journey; material translated into other learning languages is marked as a draft and still needs fluent-speaker review.

## What the app does

- **Story boards:** listen to illustrated family and cultural stories, replay them, and retell what you remember in the language you are learning.
- **50-level speaking game:** practise short phrases and progress through speaking challenges.
- **Your own phrases:** write something in English or Hindi, hear it in your selected learning language, then say it back for feedback.
- **Learner profiles:** sign in, save language and learning preferences, and return to saved progress.

## Run locally

Requirements: Node.js 20 or newer and npm.

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and fill in the values described below.
3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000).

To create a production build and serve it locally:

```bash
npm run build
npm start
```

## Connect Supabase

Create a Supabase project and set these values in `.env.local`:

- `NEXT_PUBLIC_SUPABASE_URL` — your project URL.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — the project's publishable key. Do not use a secret or service-role key here.

Apply `supabase/migrations/20261227000000_learner_accounts.sql` in the Supabase SQL editor. This creates the learner profile and progress tables with row-level security. Users can create an account from the app, confirm their email if required by the project settings, and choose their learning preferences once.

## Connect Sarvam

Set `SARVAM_API_KEY` in `.env.local`. It is read by server-side code and must never be renamed to a `NEXT_PUBLIC_` variable or committed to Git.

Optional model overrides (the defaults are shown):

```dotenv
SARVAM_CHAT_MODEL=sarvam-105b
SARVAM_TUTOR_MODEL=sarvam-105b-conversations
SARVAM_STT_MODEL=saaras:v4
SARVAM_TTS_MODEL=bulbul:v3
```

The app uses:

- **Sarvam 105B** for evaluating speaking challenges and story retellings.
- **Sarvam 105B Conversations** for short tutor guidance and hints.
- **Saaras v4** to transcribe learner speech. Recordings are sent for transcription and are not stored by the app.
- **Bulbul v3** to speak lesson phrases and story content in the selected learning language.
- **Mayura v1** for colloquial English ↔ Indian-language translation, including learner-written phrases.
- **Sarvam Translate v1** for direct translation between Indian languages when preparing lesson content.

Translation is used as a draft, not as fluent-speaker approval. The app routes provider requests through Next.js server handlers; the Sarvam key is not sent to the browser.

## Useful commands

```bash
npm run lint
npm run test
npm run build
```

The `/sarvam-test` page is available only in development and can be used to check the server-side chat integration.

## Stack

Next.js App Router, React, TypeScript, Tailwind CSS, Supabase Auth and PostgreSQL, and server-side Sarvam API routes.
