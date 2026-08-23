# GourdeArena

A single-page eSports tournament and wagering platform built exclusively for **eFootball Mobile** 1v1 matches, with all money denominated in Haitian Gourdes (HTG) and a full French / Kreyòl Ayisyen language toggle.

## What it does

- **Auth & roles** — players sign up / log in with a username and password. A single hardcoded admin credential pair routes straight into a protected Admin Control Center, completely separate from player accounts.
- **Wallet (HTG)** — players deposit via MonCash or Natcash to a shown destination number (`509 55276094`, copyable), upload payment proof, and the request is queued for admin review. New players start at `0.00 HTG`.
- **Match lobby & escrow** — players create a 1v1 eFootball Mobile challenge with a room ID and HTG stake, publishing it to a public queue. Accepting a match locks both players' stakes into escrow and opens a private chat between them.
- **Result submission & admin adjudication** — both players can upload result proof inside the match room. The admin reviews funding requests, active matches, chat logs, and result proofs, then picks the winner. Only then does the system pay out 95% of the pooled stake to the winner and route 5% to the platform balance.
- **Bilingual UI** — every string in the app is served from a French / Kreyòl Ayisyen translation table, switchable at any time from the header.

## Tech

- React 19 + TanStack Start + TanStack Router
- Tailwind CSS 4 (custom dark neon esports theme)
- TypeScript, strict mode
- State: a single React Context backed by `localStorage` — no backend, everything runs client-side

## Running locally

```bash
npm install
npm run dev
```

The dev server starts on port 3000. Open it in a browser and use the **Admin** tab on the login screen with ID `theard07` / passcode `theard509` to reach the Admin Control Center, or sign up as a regular player.

## Notes

- All balances persist in the browser's `localStorage`; clearing site data resets the platform.
- The admin credential pair is intentionally fixed in code (`src/lib/store.tsx`) rather than stored as a regular account.
