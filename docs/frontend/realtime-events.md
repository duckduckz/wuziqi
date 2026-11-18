
# CloudBoard Arena — Realtime Events

## Purpose

Backend SignalR connections and events.

Source of truth:
- src/CloudBoardArena.Api/Realtime/Hubs/
- src/CloudBoardArena.Api/Realtime/Services/
- src/CloudBoardArena.Application/Common/Realtime/Events/

## Hub endpoints

/hubs/presence
/hubs/lobby
/hubs/game
/hubs/user

Authentication for realtime hub connections.

SignalR implementation for later frontend phase.

## LobbyHub methods

JoinLobby()
LeaveLobby()
JoinRoom(roomId)
LeaveRoom(roomId)

JoinRoom requires the current user to be an active
player in that room.

## GameHub methods

JoinGame(gameId)
LeaveGame(gameId)
JoinAsSpectator(gameId)
LeaveSpectator(gameId)

Spectator permissions are checked by the backend.

## PresenceHub methods

GetFriendsPresence()

## UserHub

The backend associates the connection with the
authenticated user's group.

There is no client-controlled JoinUser method.

## Server-to-client event names

Lobby and rooms:
- RoomCreated
- RoomUpdated
- RoomClosed
- PlayerJoined
- PlayerLeft

Game:
- GameStarted
- MovePlaced
- TurnChanged
- GameEnded
- DrawOfferChanged

Messaging:
- LobbyMessageReceived
- GameMessageReceived
- PrivateMessageReceived
- RoomMessageReceived

Social and notifications:
- NotificationReceived
- UnreadCountsChanged
- FriendRequestReceived
- FriendRequestAccepted
- FriendListUpdated
- GameInviteReceived
- GameInviteAccepted
- PresenceChanged

Connections:
- PlayerDisconnected
- PlayerReconnected
- SpectatorJoined
- SpectatorLeft

## Example: MovePlaced payload shape

{
  "gameId": "guid",
  "moveId": "guid",
  "moveNumber": 1,
  "playerUserId": "guid",
  "row": 7,
  "column": 7,
  "createdAt": "ISO-8601 timestamp"
}

## Example: RoomUpdated payload shape

{
  "roomId": "guid",
  "status": 0,
  "playerCount": 1,
  "spectatorCount": 0,
  "gameId": null,
  "hostUserId": "guid",
  "updatedAt": null
}


### Connection ownership

All SignalR HubConnection instances are owned by:

frontend/src/lib/realtime/connectionManager.ts

React components must not create independent HubConnection
instances.

The manager maintains one connection per hub type.

### Authentication

Hub connections use the current in-memory access token.

The accessTokenFactory calls the existing refreshSession()
function when the token is close to expiration.

The refresh token remains in an HttpOnly cookie.

Do not store access or refresh tokens in localStorage.

### Connection lifecycle

- UserHub: authenticated session
- PresenceHub: authenticated session
- LobbyHub: Lobby or room routes
- GameHub: active game or spectator routes

All connections are stopped on logout or session expiration.

### Lobby subscriptions

/lobby:
JoinLobby()

/rooms/:roomId:
JoinRoom(roomId)

When changing room subscriptions:

1. Leave the previous group.
2. Join the new group.

Joining a SignalR room group does not grant room membership.
A player must first join the room through REST.

### Game subscriptions

/games/:gameId:
JoinGame(gameId)

/games/:gameId?spectate=1:
JoinAsSpectator(gameId)

Game access and spectator eligibility are verified by
the backend.

### User events

UserHub automatically associates the connection with
the authenticated user.

No JoinUser() method exists.

### Presence

PresenceHub.GetFriendsPresence() returns a snapshot
of the authenticated user's friends.

PresenceChanged events are delivered through UserHub.

### Reconnection

Automatic reconnect does not restore old SignalR groups.

After reconnect:

1. Rejoin the desired lobby, room, or game group.
2. Fetch the latest room or game state through REST.
3. Refresh relevant message and notification caches.
4. Refresh friend-presence snapshots.
5. Reconcile UI state with authoritative backend data.

Initial connection failures require an explicit retry.

### React Query synchronization

Realtime events invalidate or update existing query caches.

Room events:
rooms.list and rooms.detail

Game events:
games.detail and games.moves

Private messages:
messages.conversation and messages.unreadCount

Notifications:
notifications.list and notifications.unreadCount

Friend events:
social.friends and social friend requests

Presence:
social.friendsPresence

### Event ordering and deduplication

Do not assume events are delivered exactly once.

Do not assume missed events are replayed automatically.

Use REST snapshots after reconnecting.

Use stable message IDs and move numbers when later
implementing client-side cache updates.

### Development diagnostics

Development-only route:

/dev/realtime

Available to authenticated users in Vite development mode.

Displays:
- Hub connection statuses
- Selected event names
- A test-room creation action
- Manual connection retry

Never expose this route or test controls in production.

### Notes

- Backend authorization is authoritative.
- Do not trust roomId or gameId merely because
  they appear in a browser URL.
- Never log raw JWTs.
- Avoid logging access_token query parameters.
- Disconnect existing realtime connections on logout.
- Reset subscriptions when switching accounts.
- Avoid cross-account QueryClient cache reuse.


