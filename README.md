# CloudBoard Arena — Play ink-wash UI replacements

Based on `feature/ink-wash-ui-redesign` commit `567bc8cf82eeccc2b5e6fed4926d3a81025bbefd` (2026-11-23).

## Install

Back up or commit your local work first. Extract this package to the root of your `wuziqi_proj` repository, preserving folders. It REPLACES the six TSX files and ADDS `frontend/src/features/play/styles/ink-play.css`.

Additionally, append the following to `frontend/src/styles/index.css`, after other CSS imports and BEFORE the `/* basic styling */` comment:

```css
@import "../features/play/styles/ink-play.css";
```

Do not replace the entire `index.css`; keep all your earlier imports intact.

## Assets needed (already on latest branch)

- frontend/public/assets/ink/backgrounds/lobby.webp
- frontend/public/assets/ink/ai/difficulty-default.webp
- frontend/public/assets/ink/ai/difficulty-selected.webp
- frontend/public/assets/ink/ai/start-match.webp
- frontend/public/assets/ink/decorations/mountain-silhouette.webp
- frontend/public/assets/ink/decorations/quick-match-illustration.webp
- frontend/public/assets/ink/decorations/quick-match-brush-title.webp

## Verify

cd frontend
npm run typecheck
npm run lint
npm run test
npm run build

The router is deliberately not changed. It should continue routing `/play` to `AiSetupPage`, and `/play/find-opponent` to `FindOpponentPage`. Existing `PlayPage.tsx` is not used by those routes.

## Non-goals

No backend/API changes. No changes to matchmaking polling, cancellation, AI game creation, or match history contracts. An API 404 must be debugged independently of this visual change.
