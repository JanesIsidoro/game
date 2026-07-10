# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Sandfield Guardians — a real-time multiplayer trivia game. An evil hacker "Game Master" is conquering the
world one country a day; players ("Fighters") answer trivia as a "General" hosts to build the digital
vaccine and save it.

## Stack

- `server/` — Node (ESM) + Express + Socket.io. Live game state lives in memory (no database); finished
  sessions are persisted to Supabase Postgres (see `services/historyService.js`).
- `client/` — Vite + React 19 + Tailwind CSS 4 + Socket.io-client + Framer Motion.
- npm workspaces (root `package.json` lists `server` and `client`) — install once from the repo root.

## Commands

```bash
npm install            # installs both workspaces, run from repo root
npm run dev             # runs server (:3001) and client (:5173) concurrently
npm run dev:server      # server only (nodemon, auto-restart)
npm run dev:client      # client only (vite)
npm run dev:client -- --host   # bind Vite to LAN so a phone can join via the lobby QR code
```

Client-only build/preview (run inside `client/`): `npm run build`, `npm run preview`. There are no lint or
test scripts configured in either workspace.

### Environment variables

- `client/.env` — `VITE_SERVER_URL` (default `http://localhost:3001`)
- `server/.env` — `PORT` (default `3001`), `CLIENT_URL` (default `http://localhost:5173`, used for CORS),
  `SUPABASE_URL` / `SUPABASE_SERVICE_KEY` (optional — service_role key, server-side only; when unset,
  session history falls back to a local `server/data/sessionHistory.json` file instead of Supabase)

## Architecture

### Server: rooms are the unit of state

Everything server-side revolves around an in-memory `rooms` Map (`server/src/rooms.js`), keyed by a
4-char room code (`SFG-XXXX`, ambiguity-free alphabet). A room holds `players` (keyed by socket id),
`teams` (fixed `alpha`/`bravo`), the current `screen`, the day's `country`, and (once launched) a `trivia`
sub-object with questions and per-question submissions.

Flow across the three server files:

- `socketHandlers.js` — the only place socket events are wired up. Each handler validates the request
  (room exists, is host, is in the right screen) then delegates to `rooms.js` or `gameLoop.js` and
  broadcasts state.
- `gameLoop.js` — owns the screen state machine and all server-side timers: `lobby → cutscene → trivia →
  podium`. `startCutscene` fetches questions and waits out a fixed cutscene duration in parallel, then
  loops `startQuestion` → (timeout) → `finalizeQuestion` → (results pause) → next question or `startPodium`.
  Per-room `setTimeout` handles are kept in a module-level `roomTimers` Map, deliberately *outside* the
  room object, so they never get pulled into a broadcast payload.
  **Only the server ever decides when a question ends or scores are computed** — this is intentional
  anti-cheat design, not an oversight.
- `rooms.js` also exports `serializeRoomState`/`sanitizeQuestionForClient`, the only functions that shape
  what gets sent to clients. They strip the raw trivia payload (correct answers, other players' pending
  answers) so a client can never see upcoming answers ahead of the server's reveal. When adding new
  room/trivia fields, extend these serializers deliberately rather than broadcasting the raw room object.

Scoring (`services/scoringService.js`) is time-based: correctness plus a speed bonus that decays linearly
over the question's `QUESTION_DURATION_MS`. Team score is the *average* score per member
(`teamRankingScore`), not the sum, so uneven team sizes don't skew results; a session is "won" once the
winning team's ranking score crosses `WIN_THRESHOLD` (70% of max possible).

Trivia questions come from OpenTDB (`services/triviaService.js`) and silently fall back to a bundled
15-question set (`data/fallbackQuestions.js`) on any fetch failure, rate limit, or bad `response_code` —
a session should never break because of the external API.

### Client: three layered contexts + a screen switch

`main.jsx` nests providers in a specific order that matters: `RoomSyncProvider` → `StreakProvider` →
`GameProvider`. `App.jsx` renders whichever screen component matches `GameContext`'s `screen` value
(`landing`, `lobby`, `cutscene`, `trivia`, `podium`, `streak_reveal`) — this switch is the entire routing
mechanism; there is no router.

- `RoomSyncContext` (`context/RoomSyncContext.jsx`) is the thin real-time layer: it owns the socket
  listeners (`room:state`, `question:new`, `question:results`, `game:podium`, `error`) and mirrors server
  state into React state 1:1. It does not derive anything — that's left to `GameContext`.
- `StreakContext` (`context/StreakContext.jsx`) wraps `services/streakService.js`, a `localStorage`-backed
  win-streak tracker that is entirely client-local and orthogonal to any one room/session. A 30-day win
  streak (max one counted result per calendar day) unlocks a one-time "reveal" screen.
- `GameContext` (`context/GameContext.jsx`) is the composition layer: it derives the active `screen` from
  `roomSync.roomState.screen`, but overrides it locally to `streak_reveal` when a podium result just
  unlocked the streak reveal — this is the one place server-driven and client-local state intentionally
  diverge. Most components should consume `useGame()`, not the lower-level contexts directly.

`services/socket.js` holds the single shared `socket.io-client` instance and the thin `emit*` wrapper
functions; there's exactly one connection for the app's lifetime.

Client components are grouped by screen under `components/<screen>/` (e.g. `components/trivia/`,
`components/podium/`, `components/cutscene/`), plus `components/layout/` for cross-screen chrome
(background, screen-transition animation).

## Working conventions

- The client is React 19 + Tailwind 4 (via `@tailwindcss/vite`, not a `tailwind.config.js`) — check
  `index.css`/`vite.config.js` before assuming a classic Tailwind config file exists.
- Keep score/timing authority on the server. Client-side timers (`hooks/useQuestionTimer.js`) are for
  display only and must not be trusted to gate scoring.
- When touching `rooms.js` serialization or `gameLoop.js` timers, preserve the split between what's stored
  in the room (authoritative, may include secrets) and what's serialized to clients (safe subset).
