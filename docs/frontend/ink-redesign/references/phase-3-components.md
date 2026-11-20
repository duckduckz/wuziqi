# CloudBoard Arena — Phase 3 Ink UI Components

## Goal

Reusable Chinese ink-wash UI components
without changing existing game and social behavior.

## Architecture

Existing shared components remain in:

frontend/src/components/ui/

New components are exported through:

frontend/src/components/ui/index.ts

## Theme Activation

The ink theme is opt-in.

Components use ink styling when rendered inside:

<div className="ink-ui" data-ink-theme="light">

Dark theme:

<div className="ink-ui" data-ink-theme="dark">

Legacy pages are not automatically migrated.

## Existing Components Updated

- Button
- Panel
- Badge
- Tabs
- TextField
- Avatar
- Spinner
- EmptyState
- ErrorState
- Modal

Existing component props and behavior must remain compatible.

## New Basic Components

- InkDivider
- InkSectionTitle
- InkInput
- InkSelect
- InkCheckbox
- InkLink
- InkActionBanner

## Composite Components

- InkInfoList
- InkPlayerRow
- InkRoomStatus
- InkChatPanel
- InkPagination
- InkPageHeading
- InkConfirmationDialog

## Shared Styling

Design tokens:

src/styles/ink-tokens.css

Component styles:

src/styles/ink-components.css

Global CSS entry:

src/styles/index.css

## Asset Usage

Create Room:

/assets/ink/banners/create-room.webp

Play vs AI:

/assets/ink/banners/play-vs-ai.webp

Other backgrounds and decorations are managed
by the page layout during later phases.

## Development Preview

Route:

/ink-preview

The route is available only in Vite development mode.

## Component Rules

1. Reuse existing shared components.
2. Do not duplicate API or SignalR state.
3. Keep keyboard interactions.
4. Preserve ARIA labels and accessible focus.
5. Avoid neon borders and glowing shadows.
6. Use parchment backgrounds and subtle borders.
7. Use SVG for small decorative details.
8. Use artwork images only for complex illustrations.
9. Avoid unnecessary cards.
10. Test light and dark theme behavior.

## Phase 3 Validation

- [ ] Scoped ink styles created
- [ ] Existing components updated safely
- [ ] Ink-specific components added
- [ ] Component exports updated
- [ ] Preview route available
- [ ] Light theme visually checked
- [ ] Dark theme visually checked
- [ ] Buttons and forms interactive
- [ ] Tabs keyboard navigation works
- [ ] Modal opens and closes
- [ ] Existing frontend tests pass
- [ ] Production build passes
- [ ] Git commits completed

## Status

IN PROGRESS