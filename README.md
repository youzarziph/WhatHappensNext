# What Happens Next?

Paste a story, anime scene, book chapter or movie summary and get an AI-generated forecast of what happens next: five outcome scenarios, character survival odds, the clues behind each prediction, and a "what if" alternative. Save your predictions, publish them to a community feed, vote on others', and track how often yours come true.

**Live demo:** not deployed yet.

## Features

- **Prediction engine** - Gemini 2.5 Flash returns structured JSON (most likely, dark ending, best ending, twist, most emotional), validated with Zod before it reaches the UI.
- **Accounts** - email + password registration, bcrypt hashing, NextAuth v5 JWT sessions.
- **History** - saved predictions with search and pagination.
- **Dashboard** - totals, average confidence, genre and mode breakdowns, activity heatmap (Recharts).
- **Community** - publish predictions, upvote/downvote, mark your own as correct/incorrect, leaderboard and daily streaks.

## Tech stack

Next.js 16 (App Router) - React 19 - TypeScript - Tailwind CSS v4 - MongoDB + Mongoose - NextAuth v5 - Google Gemini - Zod - Framer Motion / GSAP - Recharts - Vitest

## Getting started

```bash
git clone https://github.com/youzarziph/WhatHappensNext.git
cd WhatHappensNext
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

Open http://localhost:3000.

| Variable         | Purpose                                                       |
| ---------------- | ------------------------------------------------------------- |
| `GEMINI_API_KEY` | Google AI Studio API key                                      |
| `MONGODB_URI`    | MongoDB connection string (Atlas or local)                    |
| `AUTH_SECRET`    | Signs session tokens. Generate with `npx auth secret`         |

## Scripts

| Command             | What it does                    |
| ------------------- | ------------------------------- |
| `npm run dev`       | Start the dev server            |
| `npm run build`     | Production build                |
| `npm run lint`      | ESLint                          |
| `npm run typecheck` | `tsc --noEmit`                  |
| `npm test`          | Vitest unit tests               |

CI (`.github/workflows/ci.yml`) runs lint, typecheck, tests and a build on every push and PR.

## Project structure

```
app/            Routes: pages (auth, dashboard, history, community, leaderboard) and API handlers
  api/predict           POST - generate (and save, if logged in) a prediction
  api/predictions/[id]  publish / vote / accuracy - owner- and auth-checked
  api/community         GET - public feed
components/     UI (prediction, dashboard, layout, providers)
lib/            Mongo connection, Gemini client, Zod schemas, rate limiter, helpers
models/         Mongoose schemas (User, Prediction, Vote)
services/       Business logic (prompt + AI response parsing, predictions, votes, stats)
types/          Types derived from the Zod schemas
tests/          Vitest tests
```

## Design decisions

- **AI output is untrusted input.** Gemini runs in JSON mode and the response is parsed and validated with Zod; out-of-range numbers are clamped, malformed responses return a clean error instead of crashing the UI.
- **Authorization lives in the query.** Owner-only operations (publish, mark accuracy) filter by `{ _id, userId }`, so touching someone else's prediction returns 404 rather than relying on a separate check.
- **Vote counters can't drift.** After every vote change the counts are recomputed from the `Vote` collection (unique index on `predictionId + userId`).
- **Types come from schemas.** `types/` is inferred from `lib/schemas.ts`, so validation and TypeScript can't disagree.
- **No env vars needed at build time.** The Mongo and Gemini clients are created lazily.

## Known limitations

- Rate limiting (`lib/rate-limit.ts`) is in-memory, so it is per server instance. It is best-effort on serverless; use a shared store such as Upstash Redis for production.
- Login attempts are not rate limited beyond bcrypt's cost factor.
- The dashboard and streak calculations load a user's predictions into memory; fine for personal use, should move to aggregation pipelines at scale.
- The community page doesn't yet show which predictions you've already voted on after a reload.
- Emails are stored lowercase; accounts created before that change with mixed-case emails need to be recreated or migrated.
- DB-level behavior is covered by mocked unit tests only; there are no integration tests against a real MongoDB yet.

## Roadmap

- [ ] Deploy to Vercel
- [ ] Integration tests against an in-memory MongoDB
- [ ] Shared rate limiting (Redis)
- [ ] Show the viewer's existing votes in the community feed
