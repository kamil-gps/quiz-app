# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # Start dev server (Turbopack) on :3000
npm run build        # Production build (catches TS errors)
npm run lint         # ESLint
```

No test framework is configured.

## Environment

`.env.local` requires:
```
QUIZ_GEMINI_KEY=<Google Gemini API key>
```

**Important:** `QUIZ_GEMINI_KEY` is used instead of `GEMINI_API_KEY` because the latter may conflict with a shell-level env var. The code in `src/lib/gemini.ts` reads `QUIZ_GEMINI_KEY` first, falling back to `GEMINI_API_KEY`. After changing `.env.local`, restart the dev server.

## Architecture

Next.js 16 App Router + Tailwind CSS v4 + TypeScript. All UI in Polish. No database — localStorage only.

### Data Flow

```
Welcome (name+age) → Dashboard (topic+mode) → /generate (SSE streaming from Gemini)
  → Quiz mode:       /quiz/[quizId] → /quiz/[quizId]/summary
  → Flashcards mode:  /flashcards/[quizId] (flip cards + grid + PDF export)
```

### API Routes (`src/app/api/quiz/`)

| Route | Method | Purpose | Model |
|-------|--------|---------|-------|
| `generate/` | POST | Quiz generation via SSE stream | `gemini-2.0-flash` (JSON mode) |
| `images/` | POST | Image generation for flashcards | `gemini-2.5-flash-image` (responseModalities) |
| `pdf/` | POST | Flashcard PDF export | @react-pdf/renderer server-side |

The generate endpoint returns `text/event-stream` with progress updates, then the full Quiz JSON. The client in `useQuizGeneration` parses SSE events via `ReadableStream.getReader()`.

### State Management

All state via React hooks + localStorage:
- `useUser` — login/logout, persisted as `quiz_app_user`
- `useQuiz` — quiz state machine (current question, scoring, answer tracking)
- `useQuizGeneration` — SSE client for `/api/quiz/generate`
- `useQuizHistory` — last 50 quizzes from `quiz_app_history`

localStorage keys: `quiz_app_user`, `quiz_app_quizzes`, `quiz_app_results`, `quiz_app_history`. All access goes through `src/lib/storage.ts` which handles SSR safety (`typeof window`).

### Gemini Integration

`src/lib/gemini.ts` — lazy client creation via `getClient()` (reads env at call time, not module load).

`src/lib/quiz-prompt.ts` — builds the system prompt with age-based difficulty:
- Ages 5-7: easy (5 questions), ages 8-10: medium (8), ages 11-14: hard (10)
- All questions are multiple choice with 4 options
- Prompt enforces strict JSON schema with educational explanations and encouragement

### PDF Generation

`src/lib/pdf-generator.tsx` uses @react-pdf/renderer with Nunito font (loaded from Google Fonts CDN). Layout: 2×2 flashcards per A4 page. The PDF route requires the full Quiz object in the request body (server has no localStorage access).

## Key Conventions

- All quiz questions are `multiple_choice` with exactly 4 options (no text input)
- Image generation is only available for flashcards mode, not quiz mode
- Category colors are assigned dynamically from an 8-color palette in `constants.ts`
- IDs generated via `nanoid(12)`
- Path alias: `@/*` → `./src/*`
- Font: Nunito (400/600/700/800) via `next/font/google`
