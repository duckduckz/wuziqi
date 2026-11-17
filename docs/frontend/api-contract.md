
# CloudBoard Arena — Frontend API Contract

## Purpose

Document the contracts used by the React frontend
to communicate with the ASP.NET Core API.

Source of truth:
- src/CloudBoardArena.Api/Contracts/
- src/CloudBoardArena.Api/Controllers/
- src/CloudBoardArena.Application/Common/Models/ReadModels/
- src/CloudBoardArena.Application/*/Models/
- src/CloudBoardArena.Application/Common/Errors/
- src/CloudBoardArena.Domain/

## Development environment

Frontend:
https://localhost:5173

Backend through Vite proxy:
http://127.0.0.1:8080

Frontend Axios base URL:
/api

Frontend requests should use relative URLs.

Example:
GET /api/rooms

## JSON conventions

- GUID -> string
- DateTimeOffset -> ISO 8601 string
- C# nullable reference/value -> T | null
- JSON property names -> camelCase
- Enums -> numeric values under current backend configuration

Special Notes:
- RoomListItem uses roomId
- RoomDetails uses id
- AuthUser uses userName
- Some player read models use username

No normalize property names without an explicit mapper.

## Authentication

POST /api/auth/register
Request: RegisterRequest
Response: 201 AuthResponse

POST /api/auth/login
Request: LoginRequest
Response: 200 AuthResponse

POST /api/auth/refresh
Request: no JSON body; browser sends refresh cookie
Response: 200 AuthResponse

GET /api/auth/me
Requires bearer token
Response: 200 AuthUser

POST /api/auth/logout
Requires bearer token
Response: 204

POST /api/auth/logout-all
Requires bearer token
Response: 204

POST /api/auth/forgot-password
Response: 202

POST /api/auth/reset-password
Response: 204

## Session security

Access token:
- Stored in JavaScript memory
- Sent using Authorization: Bearer <token>
- Not persisted in localStorage

Refresh token:
- HttpOnly cookie
- Secure
- SameSite=Strict
- Cookie path: /api/auth
- Never directly read by frontend JavaScript

Use same-origin requests through Vite during development.

## Rooms

GET /api/rooms
Anonymous access
Query: page, pageSize, status, visibility
Response: PagedResult<RoomListItem>

GET /api/rooms/{roomId}
Anonymous endpoint with viewer-dependent access
Response: RoomDetails

POST /api/rooms
Requires authentication
Request: CreateRoomRequest
Response: 201 RoomDetails

POST /api/rooms/{roomId}/join
Requires authentication
Request: optional JoinRoomRequest
Response: RoomDetails

POST /api/rooms/{roomId}/leave
Requires authentication
Response: 204

POST /api/rooms/{roomId}/start
Requires authentication
Response: RoomDetails

PUT /api/rooms/{roomId}/settings
Requires authentication
Response: RoomDetails

## Games

GET /api/games/{gameId}
Response: GameDetails

GET /api/games/{gameId}/moves
Response: GameMove[]

POST /api/games/{gameId}/moves
Request: PlaceMoveRequest
Response: 201 PlaceMoveResult

POST /api/games/{gameId}/resign
Response: GameDetails

POST /api/games/{gameId}/draw-offer
Response: GameDetails

POST /api/games/{gameId}/draw-offer/accept
Response: GameDetails

POST /api/games/{gameId}/draw-offer/decline
Response: GameDetails

POST /api/games/{gameId}/draw-offer/cancel
Response: GameDetails

All routes above are authenticated.

## Players

GET /api/players/me
Requires authentication
Response: PlayerProfile

PATCH /api/players/me
Requires authentication
Response: PlayerProfile

GET /api/players/{userId}
Anonymous access
Response: PlayerProfile

GET /api/players/{userId}/stats
Anonymous access
Response: PlayerStatistics

GET /api/players/{userId}/history
Anonymous access
Response: PagedResult<GameHistoryItem>

GET /api/players/search
Requires authentication
Response: PagedResult<UserSearchResult>

GET /api/players/online
Requires authentication
Query includes friendsOnly
Response: PagedResult<OnlinePlayer>

## Leaderboard

GET /api/leaderboard
Anonymous access
Response: PagedResult<LeaderboardPlayer>

GET /api/leaderboard/period
Anonymous access
Query includes period
Response: PagedResult<PeriodLeaderboardPlayer>

## Social

GET /api/social/friends
Response: Friend[]

GET /api/social/friend-requests/received
Response: FriendRequest[]

GET /api/social/friend-requests/sent
Response: FriendRequest[]

POST /api/social/friend-requests
Request: SendFriendRequestRequest

POST /api/social/friend-requests/{requestId}/accept
POST /api/social/friend-requests/{requestId}/decline
POST /api/social/friend-requests/{requestId}/cancel

DELETE /api/social/friends/{userId}

All social routes require authentication.

## Messaging

GET /api/messages/lobby
POST /api/messages/lobby

GET /api/games/{gameId}/chat
POST /api/games/{gameId}/chat

GET /api/conversations
POST /api/conversations

GET /api/conversations/{conversationId}/messages
POST /api/conversations/{conversationId}/messages

POST /api/conversations/{conversationId}/read

All listed messaging routes require authentication.

## Notifications

GET /api/notifications
GET /api/notifications/unread-count

POST /api/notifications/{notificationId}/read
POST /api/notifications/read-all

All notification routes require authentication.

## Pagination

Default page: 1
Default page size: 20
Maximum page size: 100
Maximum page: 100000

Response:
{
  "items": [],
  "page": 1,
  "pageSize": 20,
  "totalCount": 0,
  "totalPages": 0
}

## Error contract

Application errors use ProblemDetails.

Relevant fields:
- status
- title
- detail
- instance
- code
- traceId

Validation errors might contain:
- errors: Record<string, string[]>

Common statuses:
- 400 Bad Request
- 401 Unauthorized
- 403 Forbidden
- 404 Not Found
- 409 Conflict
- 429 Too Many Requests
- 500 Internal Server Error

Frontend implementation:
src/lib/api/apiError.ts

## Ownership rules

- Backend validates all game actions.
- Backend controls room enrollment and game turns.
- Frontend does not directly change authoritative game state.
- REST is used for commands and initial snapshots.
- SignalR is used for realtime state-change notifications.
- TanStack Query caches and refetches server state.
