
# CloudBoard Arena — Frontend Route Map

React Router has not yet been configured with
the final application routes.

## Public pages

/login
/register
/forgot-password
/reset-password
/leaderboard
/players/:userId

## Authenticated pages

/lobby
/play
/rooms/:roomId
/games/:gameId
/profile
/profile/edit
/friends
/messages
/messages/:conversationId
/notifications
/settings

## Game result display

The result can be displayed as a modal or game
result screen using the associated gameId.

Final routing details will be decided in the
gameplay UI phase.

## Planned navigation rules

- Unauthenticated users can view public pages.
- Protected pages require authentication.
- Attempting to open a protected page may redirect
  to login.
- After login, return users to their intended page
  when appropriate.
- Game and room access remain backend-authorized.
- Error pages cover not-found and inaccessible resources.

## Important

Frontend routes and backend API routes are separate.

Frontend:
  /rooms/:roomId

Backend:
  /api/rooms/{roomId}

A React Router path is not an API endpoint.
