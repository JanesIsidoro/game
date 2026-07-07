# Sandfield Guardians

Real-time multiplayer trivia game. An evil hacker "Game Master" is conquering the world one country a day —
Sandfield Guardians answer trivia to build the digital vaccine and save it.

## Stack

- `server/` — Node + Express + Socket.io, in-memory authoritative game state
- `client/` — Vite + React + Tailwind CSS, Socket.io-client

## Running locally

```bash
npm install       # installs both workspaces
npm run dev       # starts server (:3001) and client (:5173) together
```

Open `http://localhost:5173` in one tab to become the **General** and create a War Room. Open a second tab
(or a second device on the same network, see below) to join as a **Fighter**.

## Playing across real devices (phone + laptop)

By default Vite only binds to localhost. To let a phone on the same Wi-Fi scan the lobby's QR code and join
for real:

```bash
npm run dev:client -- --host
```

Vite will print a `Network:` URL (your machine's LAN IP). The QR code encodes that origin, so as long as
your phone is on the same network, scanning it will open the join screen pre-filled with the room code.

## Environment variables

- `client/.env` — `VITE_SERVER_URL` (defaults to `http://localhost:3001`)
- `server/.env` — `PORT` (defaults to `3001`), `CLIENT_URL` (defaults to `http://localhost:5173`, used for CORS)

## Fallback trivia

The server fetches 15 questions from the Open Trivia DB. If that request fails, rate-limits, or returns a
non-success `response_code`, it silently falls back to a bundled set of 15 espionage/geography/science
questions so a session never breaks.
