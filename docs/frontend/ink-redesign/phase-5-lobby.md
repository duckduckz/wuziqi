# CloudBoard Arena — Phase 5 Lobby Redesign

## Goal

Redesign real Lobby page using the Chinese
ink-wash design system.


## Visual Reference

The Lobby ink-wash design mockup.

Design characteristics:

- Neutral warm-gray parchment background
- Pale gray ink mountains
- Soft plum blossom decorations
- Charcoal typography
- Seal-red accents
- Jade-colored primary actions
- Thin traditional borders
- Minimal use of cards
- No neon glow

## Architecture

Main page:

frontend/src/features/lobby/pages/LobbyPage.tsx

Feature styles:

frontend/src/features/lobby/styles/ink-lobby.css

Shared design tokens:

frontend/src/styles/ink-tokens.css

Shared components:

frontend/src/components/ui/

## Existing Backend Integration

Keep:

- useLobbyRooms
- useCurrentRoom
- useOnlinePlayers
- lobbyApi
- roomsApi
- queryKeys
- React Query cache invalidation
- Existing realtime coordination

Do not duplicate the above functionality.

## Page Areas

### Lobby Header

Use ink typography and a seal-red status label.

### Action Banners

Keep the existing InkActionBanner component.

- Create Room
- Play vs AI

Artwork remains in WebP files.

### Current Room

Use a compact parchment strip.

Keep:

- Current room detection
- Return to Room
- Return to Game
- Leave Room
- Leave confirmation
- API error handling

### Game Rooms

Use a semantic HTML table.

Columns:

- Room
- Mode
- Visibility
- Players
- Status
- Created
- Actions

Keep:

- Waiting
- Playing
- Finished / Between Matches
- Closed
- Public / Private
- Password protection
- Join
- Spectate
- Watch
- Return
- Full room restrictions
- Active room restrictions

Search remains scoped to loaded rooms
on the current page.

Status and visibility filters remain
server-side operations.

### Players Panel

Tabs:

- Players
- Friends
- Lobby Chat

Keep existing query logic and mutations.

### Lobby Chat

Keep:

- Infinite history
- Cursor pagination
- Duplicate removal
- Message sorting
- Automatic scrolling
- Send message
- Loading and errors
- Existing realtime coordination

### Dialogs

Redesign:

- Create Room
- Join Room
- Leave Room

Preserve validation and backend errors.

## Responsive Strategy

Desktop:

- Game Rooms table on the left
- Players panel on the right

Tablet:

- Panels stack if needed

Mobile:

- Action banners stack vertically
- Table remains horizontally scrollable
- Dialogs remain usable

## Accessibility

- Use HTML table semantics
- Preserve tab keyboard navigation
- Preserve visible focus
- Preserve form labels
- Preserve accessible button names
- Preserve dialog interactions
- Do not use images as interactive text

## Validation

- [ ] Lint passes
- [ ] Typecheck passes
- [ ] Unit tests pass
- [ ] Build passes
- [ ] Desktop screenshot reviewed
- [ ] Laptop screenshot reviewed
- [ ] Mobile screenshot reviewed
- [ ] Create Room works
- [ ] Join Room works
- [ ] Leave Room works
- [ ] Spectate works
- [ ] Filters and pagination work
- [ ] Friend request works
- [ ] Private messaging works
- [ ] Lobby Chat works
- [ ] Realtime behavior checked
- [ ] No unexpected UI regressions

## Status

IN PROGRESS
