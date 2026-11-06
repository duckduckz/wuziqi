namespace CloudBoardArena.Api.Realtime.Hubs;

public sealed class LobbyHub : RealtimeHubBase
{
    private readonly IRoomRepository _rooms;

    public LobbyHub(
        ConnectionRegistry registry,
        IRealtimeNotifier notifier,
        ISocialRepository social,
        IUserPresenceWriter presenceWriter,
        IRoomRepository rooms,
        TimeProvider clock)
        : base(
            registry,
            notifier,
            social,
            presenceWriter,
            clock)
    {
        _rooms = rooms;
    }

    public async Task JoinLobby()
    {
        if (Registry.GetConnection(
                Context.ConnectionId)?.RoomId is not null)
        {
            throw new HubException(
                "Leave your room subscription before joining the lobby.");
        }
        await Groups.AddToGroupAsync(
            Context.ConnectionId,
            RealtimeGroups.Lobby);

        await UpdatePresenceAsync(
            PresenceStatus.InLobby);
    }

    public async Task LeaveLobby()
    {
        if (Registry.GetConnection(
                Context.ConnectionId)?.RoomId is not null)
        {
            throw new HubException(
                "Leave the room subscription before leaving the lobby.");
        }
        
        await Groups.RemoveFromGroupAsync(
            Context.ConnectionId,
            RealtimeGroups.Lobby);

        await UpdatePresenceAsync(
            PresenceStatus.Online);
    }

    public async Task JoinRoom(Guid roomId)
    {
        var existingRoomId =
            Registry.GetConnection(Context.ConnectionId)?.RoomId;

        if (existingRoomId.HasValue
            && existingRoomId.Value != roomId)
        {
            throw new HubException(
                "Leave your current room subscription first.");
        }

        if (!await _rooms.IsUserInRoomAsync(
                roomId,
                CurrentUserId,
                Context.ConnectionAborted))
        {
            throw new HubException(
                "You are not an active player in this room.");
        }

        await Groups.AddToGroupAsync(
            Context.ConnectionId,
            RealtimeGroups.Room(roomId));

        await UpdatePresenceAsync(
            PresenceStatus.InRoom,
            roomId: roomId);
    }

    public async Task LeaveRoom(Guid roomId)
    {
        var connection = Registry.GetConnection(
            Context.ConnectionId
        );

        if (connection?.RoomId != roomId)
        {
            throw new HubException("you are not subscribed to this room");
        }

        await Groups.RemoveFromGroupAsync(
            Context.ConnectionId,
            RealtimeGroups.Room(roomId)
        );

        await UpdatePresenceAsync(
            PresenceStatus.InLobby
        );
            
    }
}