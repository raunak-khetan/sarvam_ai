# Apni Boli frontend

The Apni Boli frontend is a Next.js App Router application built with TypeScript and Tailwind CSS. The product is for heritage-language learning broadly; Gujarati is the first learning journey being validated.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Validate

```bash
npm run lint
npm run build
```

Sarvam credentials must only be used by server-side routes or services. Never expose API keys in client components or `NEXT_PUBLIC_*` environment variables.

The frontend includes the responsive marketing landing page, learner onboarding, a Gujarati learning-journey dashboard, the Uttarayan story introduction, and a phrase page with Dadi's voice and speech-to-text. Onboarding preferences are stored in browser local storage for the demo. Uttarayan phrases are drafts with `reviewed: false` until a fluent speaker approves them. Run `npm run audio` to cache those lines in `public/audio`. Speaking challenges, story unlock, and saved progress are follow-up implementation work.

## Test Sarvam connectivity

Copy `frontend/.env.example` to `frontend/.env.local`, set `SARVAM_API_KEY`, and start the development server. Open [http://localhost:3000/sarvam-test](http://localhost:3000/sarvam-test) to send a short prompt through a development-only Route Handler to Sarvam's `sarvam-105b-conversations` model. Requests use the server-only Sarvam client with a 15-second timeout and one retry for temporary rate-limit/service errors. The key stays on the server; the test route is disabled in production.
