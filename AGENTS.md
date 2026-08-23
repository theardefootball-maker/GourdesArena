# AGENTS.md

This document provides an overview of the project structure for developers and AI agents working on this codebase.

## Project Overview

GourdeArena is a single-page eSports platform for organizing 1v1 wagered matches, exclusively for **eFootball Mobile**. Players fund their wallet in Haitian Gourdes (HTG) via MonCash/Natcash, challenge each other for a stake, chat privately in a match room, submit result proofs, and an admin adjudicates the winner. On admin confirmation, 95% of the combined stake pool is credited to the winner and 5% goes to the platform ("house") balance. The entire UI is bilingual (French / Kreyòl Ayisyen) via a language toggle.

### Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | TanStack Start |
| Frontend | React 19, TanStack Router v1 |
| Build | Vite 7 |
| Styling | Tailwind CSS 4 (custom dark neon esports theme) |
| Language | TypeScript 5.9 (strict mode) |
| Persistence | Browser `localStorage` (no backend) |
| Deployment | Netlify |

## Directory Structure

```
├── src
│   ├── App.tsx                    # View router for the whole app (dashboard/wallet/lobby/match room/admin)
│   ├── components
│   │   ├── LoginScreen.tsx         # Login / signup / admin login tabs
│   │   ├── TopBar.tsx              # Shared header: balance, language toggle, logout
│   │   ├── PlayerDashboard.tsx     # Player home: stats, quick actions, active matches
│   │   ├── WalletPanel.tsx         # MonCash/Natcash deposit form + funding request history
│   │   ├── MatchLobby.tsx          # Create challenge + public open-match queue
│   │   ├── MatchRoom.tsx           # Escrow status, private chat, result proof submission
│   │   └── AdminPanel.tsx          # Admin Control Center: funding, matches, chat logs, proofs, payouts
│   ├── lib
│   │   ├── store.tsx               # Global app state (Context + useState), all business logic, localStorage sync
│   │   ├── i18n.ts                 # French / Kreyòl translation dictionaries
│   │   ├── useT.ts                 # Translation hook bound to current language
│   │   └── files.ts                # File -> base64 data URL helper for proof uploads
│   ├── routes
│   │   ├── __root.tsx               # HTML shell, fonts, global styles
│   │   └── index.tsx                # Single route "/" rendering <App />
│   ├── router.tsx
│   └── styles.css                   # Tailwind import + shared utility classes (.card, .btn-primary, .input, ...)
├── netlify.toml
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Key Concepts

### State & persistence

All application state (players, wallet balances, funding requests, matches, chat, house balance, selected language) lives in `src/lib/store.tsx` inside a single React Context (`StoreProvider`). Every state change is written to `localStorage` under the key `gourdearena_state_v1`, and reloaded on startup — there is no server or database. `Session` (guest / player / admin) is kept only in memory and resets on reload.

### Auth

- Regular users sign up with a username/password (stored client-side); login checks the local player list.
- **Admin** access is hardcoded to a single fixed credential pair (`Theard` / `Theard509`, see `ADMIN_ID` / `ADMIN_PASSCODE` in `store.tsx`) and is a completely separate login path that goes straight to `AdminPanel`, never mixed with regular player accounts.

### Money — always HTG

Every stake, deposit, wallet balance, and platform fee is denominated in Haitian Gourdes and rendered with `formatHTG()`. New players start at `0.00 HTG`. Payment channels (currently MonCash and Natcash, both pointing at `509 55276094`) are a plain array in state (`state.channels`); the admin can update their displayed numbers from the Payment Numbers tab.

### Match lifecycle

`open` (published in the public queue) → `locked` (an opponent accepted, both stakes moved into escrow, private chat unlocked) → `result_pending` (one or both players submitted a result proof) → `completed` (admin picked the winner; 95% of the pooled stake pays the winner, 5% goes to `houseBalance`).

### Internationalization

`src/lib/i18n.ts` exports a `translations` object keyed by `fr` and `ht` (Haitian Creole). `useT()` reads the active language from the store and returns a lookup function. Every user-facing string in the app goes through this function — there is no hardcoded UI copy outside of `i18n.ts`.

## Development Commands

```bash
npm run dev      # Start dev server (vite dev --port 3000)
npm run build    # Production build
```

## Conventions

- Components: PascalCase, one component per file in `src/components/`.
- All business logic (funds, escrow, matches, funding requests) lives in `store.tsx` — components only call the exposed action functions, they never mutate state directly.
- All money amounts are plain numbers in HTG, rounded to 2 decimals at the point of calculation (stake splits, fees).
- Rules that must never be violated: matches are eFootball **Mobile** only; the 95/5 payout split only executes from `confirmWinner()`, which is only reachable from `AdminPanel`.
