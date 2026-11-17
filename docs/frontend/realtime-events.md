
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

## Future frontend integration

1. Obtain an authenticated access token.
2. Connect to the appropriate hub.
3. Subscribe to required server events.
4. Join the relevant lobby/game group.
5. Update or invalidate TanStack Query caches.
6. Handle disconnects and reconnections.
7. Fetch authoritative snapshots after reconnecting.


