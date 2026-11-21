# Phase 6 — Ink Waiting Room

## Goal

Redesign Waiting Room and waiting spectator views
using the CloudBoard Arena ink wash design system.


## Visual Design

- Neutral parchment background
- Soft gray ink mountains
- Seal-red accents
- Muted jade actions
- Warm wooden Gomoku board
- Traditional typography
- Fine dividers instead of large cards

## Architecture

Page:
- RoomWaitingPage
- RoomWatchPage

Presentation:
- RoomHeader
- RoomPlayers
- RoomPlayerSlot
- RoomWaitingBoard
- RoomInfoPanel
- InviteFriendsPanel
- RoomChat
- StartGameButton
- PostGamePanel

Dialogs:
- RoomSettingsModal
- LeaveRoomDialog

Styling:
- ink-room.css
- Shared ink design tokens

## Existing Logic Preserved

- Room detail query
- Host and guest roles
- Room lifecycle statuses
- Start game
- Rematch
- Leave room
- Room settings validation
- Friend invitations
- Chat history and sending
- SignalR synchronization
- Reconnect recovery
- Previous match result
- Spectator permissions

## Room Lifecycle

Waiting → Playing → Finished

Finished rooms remain available for another match,
provided existing backend room rules allow it.

Closed rooms are not joinable.

## Board

Reuse the existing GomokuBoard with
interactive=false for the Waiting Room.

Keep board interaction in the Game page.

## Testing

- [ ] Lint
- [ ] Typecheck
- [ ] Unit tests
- [ ] Build
- [ ] Host starts game
- [ ] Guest cannot start game
- [ ] Rematch works
- [ ] Room settings work
- [ ] Leave confirmation works
- [ ] Friend invitation works
- [ ] Chat works
- [ ] Realtime updates work
- [ ] Spectator permissions work
- [ ] Desktop layout checked
- [ ] Tablet layout checked
- [ ] Mobile layout checked

## Status


