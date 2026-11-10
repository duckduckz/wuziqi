namespace CloudBoardArena.Api.Realtime.Services;

public sealed class SignalRRealtimeNotifier
    : IRealtimeNotifier
{
    private readonly IHubContext<LobbyHub> _lobby;
    private readonly IHubContext<GameHub> _game;
    private readonly IHubContext<UserHub> _user;
    private readonly ConnectionRegistry _registry;
    private readonly ILogger<SignalRRealtimeNotifier> _logger;

    public SignalRRealtimeNotifier(
        IHubContext<LobbyHub> lobby,
        IHubContext<GameHub> game,
        IHubContext<UserHub> user,
        ConnectionRegistry registry,
        ILogger<SignalRRealtimeNotifier> logger)
    {
        _lobby = lobby;
        _game = game;
        _user = user;
        _registry = registry;
        _logger = logger;
    }

    // LOBBY / ROOMS

    public Task RoomCreatedAsync(
        RoomCreatedEventDto value,
        CancellationToken ct = default)
        => Deliver("RoomCreated", () =>
            _lobby.Clients.Group(RealtimeGroups.Lobby)
                .SendAsync("RoomCreated", value));

    public Task RoomUpdatedAsync(
        RoomUpdatedEventDto value,
        CancellationToken ct = default)
        => Deliver("RoomUpdated", async () =>
        {
            await _lobby.Clients.Group(
                RealtimeGroups.Lobby)
                .SendAsync("RoomUpdated", value);

            await _lobby.Clients.Group(
                RealtimeGroups.Room(value.RoomId))
                .SendAsync("RoomUpdated", value);
        });

    public Task RoomClosedAsync(
        RoomClosedEventDto value,
        CancellationToken ct = default)
        => Deliver("RoomClosed", async () =>
        {
            var group = RealtimeGroups.Room(value.RoomId);

            try
            {
                // notify lobby subscribers
                await _lobby.Clients.Group(
                    RealtimeGroups.Lobby)
                    .SendAsync("RoomClosed", value, ct);

                // notify room members before removing subscriptions
                await _lobby.Clients.Group(group)
                    .SendAsync("RoomClosed", value, ct);
            }
            finally
            {
                // clean up both host and guest connections
                var connectionIds =
                    _registry.RemoveAllRoomSubscriptions(
                        value.RoomId);

                foreach (var connectionId in connectionIds)
                {
                    try
                    {
                        await _lobby.Groups.RemoveFromGroupAsync(
                            connectionId,
                            group,
                            CancellationToken.None);
                    }
                    catch (Exception ex)
                    {
                        _logger.LogWarning(
                            ex,
                            "Failed to remove a closed room subscription.");
                    }
                }
            }
        });

    public Task PlayerJoinedAsync(
        PlayerJoinedEventDto value,
        CancellationToken ct = default)
        => Deliver("PlayerJoined", () =>
            _lobby.Clients.Group(
                RealtimeGroups.Room(value.RoomId))
                .SendAsync("PlayerJoined", value));

    public Task PlayerLeftAsync(
        PlayerLeftEventDto value,
        CancellationToken ct = default)
        => Deliver("PlayerLeft", async () =>
        {
            var group = RealtimeGroups.Room(value.RoomId);

            try
            {
                await _lobby.Clients.Group(group)
                    .SendAsync("PlayerLeft", value);
            }
            finally
            {
                var ids = _registry.RemoveRoomSubscriptions(
                    value.UserId,
                    value.RoomId);

                foreach (var connectionId in ids)
                {
                    try
                    {
                        await _lobby.Groups.RemoveFromGroupAsync(
                            connectionId,
                            group);
                    }
                    catch (Exception ex)
                    {
                        _logger.LogWarning(
                            ex,
                            "Failed to remove room group subscription.");
                    }
                }
            }
        });


    // GAME
    public Task GameStartedAsync(
        GameStartedEventDto value,
        CancellationToken ct = default)
        => Deliver("GameStarted", async () =>
        {
            await _lobby.Clients.Group(
                RealtimeGroups.Room(value.RoomId))
                .SendAsync("GameStarted", value);

            await _game.Clients.Group(
                RealtimeGroups.Game(value.GameId))
                .SendAsync("GameStarted", value);
        });

    public Task MovePlacedAsync(
        MovePlacedEventDto value,
        CancellationToken ct = default)
        => Deliver("MovePlaced", () =>
            _game.Clients.Group(
                RealtimeGroups.Game(value.GameId))
                .SendAsync("MovePlaced", value));

    public Task TurnChangedAsync(
        TurnChangedEventDto value,
        CancellationToken ct = default)
        => Deliver("TurnChanged", () =>
            _game.Clients.Group(
                RealtimeGroups.Game(value.GameId))
                .SendAsync("TurnChanged", value));

    public Task GameEndedAsync(
        GameEndedEventDto value,
        CancellationToken ct = default)
        => Deliver("GameEnded", () =>
            _game.Clients.Group(
                RealtimeGroups.Game(value.GameId))
                .SendAsync("GameEnded", value));


    // MESSAGING
    public Task LobbyMessageReceivedAsync(
        LobbyMessageReceivedEventDto value,
        CancellationToken ct = default)
        => Deliver("LobbyMessageReceived", () =>
            _lobby.Clients.Group(RealtimeGroups.Lobby)
                .SendAsync("LobbyMessageReceived", value));

    public Task GameMessageReceivedAsync(
        GameMessageReceivedEventDto value,
        CancellationToken ct = default)
        => Deliver("GameMessageReceived", () =>
            _game.Clients.Group(
                RealtimeGroups.Game(value.GameId))
                .SendAsync("GameMessageReceived", value));

    public Task PrivateMessageReceivedAsync(
        Guid recipientUserId,
        PrivateMessageReceivedEventDto value,
        CancellationToken ct = default)
        => Deliver("PrivateMessageReceived", () =>
            _user.Clients.Group(
                RealtimeGroups.User(recipientUserId))
                .SendAsync("PrivateMessageReceived", value));

    public Task RoomMessageReceivedAsync(
        RoomMessageReceivedEventDto value,
        CancellationToken ct = default)
        => Deliver("RoomMessageReceived", () =>
            _lobby.Clients.Group(
                RealtimeGroups.Room(value.RoomId))
                .SendAsync(
                    "RoomMessageReceived",
                    value,
                    ct));

    // NOTIFICATIONS
    public Task NotificationReceivedAsync(
        Guid recipientUserId,
        NotificationReceivedEventDto value,
        CancellationToken ct = default)
        => Deliver("NotificationReceived", () =>
            _user.Clients.Group(
                RealtimeGroups.User(recipientUserId))
                .SendAsync("NotificationReceived", value));

    public Task UnreadCountsChangedAsync(
        Guid recipientUserId,
        UnreadCountsChangedEventDto value,
        CancellationToken ct = default)
        => Deliver("UnreadCountsChanged", () =>
            _user.Clients.Group(
                RealtimeGroups.User(recipientUserId))
                .SendAsync("UnreadCountsChanged", value));


    // SOCIAL
    public Task FriendRequestReceivedAsync(
        Guid recipientUserId,
        FriendRequestReceivedEventDto value,
        CancellationToken ct = default)
        => Deliver("FriendRequestReceived", () =>
            _user.Clients.Group(
                RealtimeGroups.User(recipientUserId))
                .SendAsync("FriendRequestReceived", value));

    public Task FriendRequestAcceptedAsync(
        Guid recipientUserId,
        FriendRequestAcceptedEventDto value,
        CancellationToken ct = default)
        => Deliver("FriendRequestAccepted", () =>
            _user.Clients.Group(
                RealtimeGroups.User(recipientUserId))
                .SendAsync("FriendRequestAccepted", value));

    public Task FriendListUpdatedAsync(
        Guid recipientUserId,
        FriendListUpdatedEventDto value,
        CancellationToken ct = default)
        => Deliver("FriendListUpdated", () =>
            _user.Clients.Group(
                RealtimeGroups.User(recipientUserId))
                .SendAsync("FriendListUpdated", value));


    // INVITATIONS
    public Task GameInviteReceivedAsync(
        Guid recipientUserId,
        GameInviteReceivedEventDto value,
        CancellationToken ct = default)
        => Deliver("GameInviteReceived", () =>
            _user.Clients.Group(
                RealtimeGroups.User(recipientUserId))
                .SendAsync("GameInviteReceived", value));

    public Task GameInviteAcceptedAsync(
        Guid recipientUserId,
        GameInviteAcceptedEventDto value,
        CancellationToken ct = default)
        => Deliver("GameInviteAccepted", () =>
            _user.Clients.Group(
                RealtimeGroups.User(recipientUserId))
                .SendAsync("GameInviteAccepted", value));


    // PRESENCE
    public Task PresenceChangedAsync(
        IReadOnlyCollection<Guid> recipientUserIds,
        PresenceChangedEventDto value,
        CancellationToken ct = default)
        => Deliver("PresenceChanged", async () =>
        {
            foreach (var userId in recipientUserIds.Distinct())
            {
                await _user.Clients.Group(
                    RealtimeGroups.User(userId))
                    .SendAsync("PresenceChanged", value);
            }
        });


    // CONNECTION LIFECYCLE
    public Task PlayerDisconnectedAsync(
        PlayerDisconnectedEventDto value,
        CancellationToken ct = default)
        => Deliver("PlayerDisconnected", () =>
            _game.Clients.Group(
                RealtimeGroups.Game(value.GameId))
                .SendAsync("PlayerDisconnected", value));

    public Task PlayerReconnectedAsync(
        PlayerReconnectedEventDto value,
        CancellationToken ct = default)
        => Deliver("PlayerReconnected", () =>
            _game.Clients.Group(
                RealtimeGroups.Game(value.GameId))
                .SendAsync("PlayerReconnected", value));


    // SPECTATORS
    public Task SpectatorJoinedAsync(
        SpectatorJoinedEventDto value,
        CancellationToken ct = default)
        => Deliver("SpectatorJoined", () =>
            _game.Clients.Group(
                RealtimeGroups.Game(value.GameId))
                .SendAsync("SpectatorJoined", value));

    public Task SpectatorLeftAsync(
        SpectatorLeftEventDto value,
        CancellationToken ct = default)
        => Deliver("SpectatorLeft", () =>
            _game.Clients.Group(
                RealtimeGroups.Game(value.GameId))
                .SendAsync("SpectatorLeft", value));

    //DRAW
    public Task DrawOfferChangedAsync(
        DrawOfferChangedEventDto value,
        CancellationToken ct = default)
        => Deliver("DrawOfferChanged", () =>
            _game.Clients.Group(
                RealtimeGroups.Game(value.GameId))
                .SendAsync(
                    "DrawOfferChanged",
                    value,
                    ct));


    // BEST-EFFORT DELIVERY
    private async Task Deliver(
        string eventName,
        Func<Task> action)
    {
        try
        {
            await action();
        }
        catch (Exception exception)
        {
            _logger.LogWarning(
                exception,
                "SignalR event delivery failed: {EventName}",
                eventName);
        }
    }
}