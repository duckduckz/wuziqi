
# CloudBoard Arena — Phase 2 Ink Design Tokens

## 1. Goal

Phase 2 defines design variables only.

Shared components and pages will be migrated
in later phases.

## 2. Source of Truth

New design tokens:

frontend/src/styles/ink-tokens.css

Legacy design tokens:

frontend/src/styles/tokens.css

Global stylesheet entry:

frontend/src/styles/index.css

## 3. Primitive Color Palette

| Token | Color |
|---|---|
| Paper | #F6F2EE |
| Ink Black | #252A2B |
| Muted | #746F69 |
| Border | #B2A69A |
| Jade | #345459 |
| Seal Red | #A34038 |
| Sage | #B8CBB8 |
| Night Ink | #1C292F |

These colors are the official visual foundation
for the ink-wash redesign.

## 4. Theme Strategy

Light Ink Theme:

- Lobby
- Waiting Room
- Authentication
- Profile
- Friends
- Leaderboard
- Other standard pages

Dark Ink Theme:

- In Game
- Other selected dark game scenes

Dark pages may contain light parchment panels.

Page text and panel text must use separate
semantic tokens to preserve readability.

## 5. Typography

Body font:

--ink-font-body

Heading font:

--ink-font-heading

Use serif typography mainly for headings.

Keep controls, chat messages, and data readable.

## 6. Layout

Header height: 76px

Maximum content width: 1600px

Panel padding: 20px to 28px

Standard controls: 44px height

Room table rows: 48px

Action banners: 100px height

## 7. Component Styling Rules

- Prefer thin borders and subtle dividers.
- Avoid neon glow effects.
- Avoid excessive shadows.
- Avoid large rounded cards.
- Keep decorative graphics separate from UI logic.
- Use ink accent colors consistently.
- Use reusable Tailwind/CSS variables.
- Keep focus indicators visible.
- Preserve existing accessibility behavior.

## 8. CSS and Tailwind Integration

Tailwind CSS v4 is used.

Custom utility colors and fonts are declared
through @theme inline.

Primitive colors should not change when switching
between light and dark themes.

Semantic colors can change by theme.

## 9. Migration Rules

Phase 2:

- Add ink-tokens.css.
- Import the file in index.css.
- Keep all legacy --arena-* tokens.
- Do not modify existing components.

Phase 3:

- Migrate shared UI components.
- Reuse current component interfaces.

Phase 4:

- Migrate AppLayout, Header, and PageBackground.
- Introduce page-level ink themes.

Phase 5-8:

- Redesign Lobby.
- Redesign Waiting Room.
- Unify GomokuBoard.
- Redesign In Game.

Final cleanup:

- Remove unused legacy tokens only after
  all affected components are migrated.

## 10. Validation

- [ ] ink-tokens.css created
- [ ] index.css imports ink-tokens.css
- [ ] Legacy tokens remain unchanged
- [ ] Light theme variables verified
- [ ] Dark theme variables verified
- [ ] npm run lint passes
- [ ] npm run typecheck passes
- [ ] npm run test passes
- [ ] npm run build passes
- [ ] No unintended visual regression

## 11. Phase Status

IN PROGRESS
