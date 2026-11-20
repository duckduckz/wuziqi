
# CloudBoard Arena — Ink Wash Assets

## Purpose

Store and optimize artistic assets for the Chinese
ink-wash UI redesign.

## Production Assets

### Backgrounds

- lobby.webp
  - Source: background5.png
  - Usage: Lobby
  - Format: WebP
  - Resolution: 1672x941

- waiting-room.webp
  - Source: background6.png
  - Usage: Waiting Room
  - Format: WebP
  - Resolution: 1672x941

- game-night.webp
  - Source: background3-night.png
  - Usage: In Game
  - Format: WebP
  - Resolution: 1672x941

### Banners

- create-room.webp
  - Usage: Create Room action
  - Format: Transparent WebP

- play-vs-ai.webp
  - Usage: Play vs AI action
  - Format: Transparent WebP

### Decorations

- plum-branch.webp
- pavilion-blossom.webp
- bamboo.webp

All decorations should preserve transparency.

### Branding

- cloudboard-logo.webp
  - Format: Lossless WebP
  - Usage: Shared BrandLogo component

## Existing Assets to Reuse

- public/assets/textures/wood-texture.webp

Do not create a second board texture without
checking the existing image first.

## Reference Mockups

- lobby-reference.webp
- waiting-room-reference.webp
- game-reference.webp

Reference images are not production page backgrounds.

## Asset Rules

1. Use WebP for complex watercolor illustrations.
2. Use SVG/CSS for UI borders, dividers, and tabs.
3. Preserve transparency for decorative assets.
4. Do not stretch aspect ratios.
5. Keep original PNG files backed up separately.
6. Do not duplicate decorations already in the background.
7. Do not place UI labels or functional text inside images.
8. Ensure decorative images do not block pointer events.
9. Keep image file paths stable across components.
10. Do not remove legacy assets until all pages are migrated.

## Verification

- [ ] Nine production WebP images generated
- [ ] Three reference images generated
- [ ] Three backgrounds checked in browser
- [ ] All transparent assets checked
- [ ] Logo sharpness checked
- [ ] File sizes recorded
- [ ] No image unexpectedly cropped
- [ ] npm run lint passes
- [ ] npm run typecheck passes
- [ ] npm run test passes
- [ ] npm run build passes

## Phase 1 Status

IN PROGRESS
