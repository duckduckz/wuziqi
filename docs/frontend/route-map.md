
# CloudBoard Arena — Frontend Routes

## Implementation status

Phase 05 implements shared routing, navigation,
and placeholder views.

Page-specific functionality is implemented
in later feature phases.

## Public routes

| Route | Implementation |
|---|---|
| /login | Functional authentication page |
| /register | Functional registration page |
| /forgot-password | Password recovery form |
| /reset-password | Password reset form |
| /leaderboard | Placeholder |
| /players/:userId | Placeholder |

## Authenticated routes

| Route | Implementation |
|---|---|
| /lobby | Temporary Lobby placeholder |
| /play | Placeholder |
| /rooms/:roomId | Placeholder |
| /games/:gameId | Placeholder |
| /ai/:matchId | Placeholder |
| /friends | Placeholder |
| /messages | Placeholder |
| /messages/:conversationId | Placeholder |
| /notifications | Placeholder |
| /profile | Placeholder |
| /settings | Placeholder |

## Administration

/admin/reports

Requires authentication and the Admin role.

The backend remains responsible for authorization.

## Development

/design-preview

Preserves the Phase 02 visual component preview.

Remove or restrict it before production deployment.

## Shared layout

AppLayout renders:

- PageBackground
- Header
- MainNavigation
- GlobalSearch
- MessageIndicator
- NotificationIndicator
- UserMenu
- Outlet

Child pages should not render a second Header
or PageBackground.

## Navigation

Primary links:
- Lobby
- Play
- Leaderboard

Secondary links:
- Messages
- Notifications
- Friends
- Profile
- Settings
- Admin Reports (Admin only)

## Search

Players:
GET /api/players/search

Requires authentication.

Rooms:
GET /api/rooms

Client-side text filtering applies only to
the retrieved page of public rooms.

## Unread counters

Messages:
GET /api/conversations/unread-count

Notifications:
GET /api/notifications/unread-count

Counts are refreshed using TanStack Query.

Realtime invalidation will be implemented later.

## Authentication

BrowserRouter is owned by App.tsx.

ProtectedRoute controls authenticated pages.

GuestOnlyRoute controls login and registration.

AdminRoute checks the Admin role.

The backend always remains the source of truth.
