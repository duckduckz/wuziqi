namespace CloudBoardArena.Api.Realtime.Hubs;

public sealed class GameHub : RealtimeHubBase
{
    private readonly IGameRepository _games;
    private readonly IRoomRepository _rooms;

    public GameHub(
        ConnectionRegistry registry,
        IRealtimeNotifier notifier,
        ISocialRepository social,
        IUserPresenceWriter presenceWriter,
        IGameRepository games,
        IRoomRepository rooms,
        TimeProvider clock)
        : base(
            registry,
            notifier,
            social,
            presenceWriter,
            clock)
    {
        _games = games;
        _rooms = rooms;
    }

    public async Task JoinGame(Guid gameId)
    {
        var existingGameId =
            Registry.GetConnection(Context.ConnectionId)?.GameId;

        if (existingGameId.HasValue
            && existingGameId.Value != gameId)
        {
            throw new HubException(
                "Leave the previous game subscription first.");
        }
        
        var game = await _games.GetByIdAsync(
            gameId,
            Context.ConnectionAborted);

        if (game is null)
        {
            throw new HubException("Game was not found.");
        }

        var room = await _rooms.GetByIdAsync(
            game.RoomId,
            Context.ConnectionAborted);

        if (room is null)
        {
            throw new HubException("Room was not found.");
        }

        var isPlayer = game.IsPlayer(CurrentUserId);

        var maySpectate =
            room.Visibility == RoomVisibility.Public
            && room.AllowSpectators
            && room.Status == RoomStatus.Playing;

        if (!isPlayer && !maySpectate)
        {
            throw new HubException(
                "You cannot join this game.");
        }

        await Groups.AddToGroupAsync(
            Context.ConnectionId,
            RealtimeGroups.Game(gameId));

        var spectator = !isPlayer;

        var countBefore = Registry.CountSpectators(gameId);

        await UpdatePresenceAsync(
            isPlayer
                ? PresenceStatus.Playing
                : PresenceStatus.InRoom,
            gameId,
            spectator);

        if (spectator)
        {
            var countAfter =
                Registry.CountSpectators(gameId);

            if (countAfter > countBefore)
            {
                await Notifier.SpectatorJoinedAsync(
                    new SpectatorJoinedEventDto(
                        gameId,
                        CurrentUserId,
                        countAfter,
                        Clock.GetUtcNow()));

                await PublishSpectatorCountAsync(
                    gameId,
                    Context.ConnectionAborted
                );
            }
        }
        else if (Registry.ConsumeGameReconnection(
                     CurrentUserId,
                     gameId))
        {
            await Notifier.PlayerReconnectedAsync(
                new PlayerReconnectedEventDto(
                    gameId,
                    CurrentUserId,
                    Clock.GetUtcNow()));
        }
    }

    public async Task LeaveGame(Guid gameId)
    {
        var connection =
            Registry.GetConnection(Context.ConnectionId);

        if (connection?.GameId != gameId)
        {
            return;
        }

        var oldCount = Registry.CountSpectators(gameId);

        await Groups.RemoveFromGroupAsync(
            Context.ConnectionId,
            RealtimeGroups.Game(gameId));

        await UpdatePresenceAsync(PresenceStatus.Online);

        if (connection.IsSpectator)
        {
            var newCount = Registry.CountSpectators(gameId);

            if (newCount < oldCount)
            {
                await Notifier.SpectatorLeftAsync(
                    new SpectatorLeftEventDto(
                        gameId,
                        connection.UserId,
                        newCount,
                        Clock.GetUtcNow()));

                await PublishSpectatorCountAsync(
                    gameId,
                    Context.ConnectionAborted
                );
            }
        }
    }

    public async Task JoinAsSpectator(Guid gameId)
    {
        var game = await _games.GetByIdAsync(
            gameId,
            Context.ConnectionAborted);

        if (game is not null
            && game.IsPlayer(CurrentUserId))
        {
            throw new HubException(
                "Game players must use JoinGame.");
        }

        await JoinGame(gameId);
    }

    public Task LeaveSpectator(Guid gameId)
        => LeaveGame(gameId);

    public override async Task OnDisconnectedAsync(
        Exception? exception)
    {
        var connection =
            Registry.GetConnection(Context.ConnectionId);

        var oldCount =
            connection?.GameId is Guid id
                ? Registry.CountSpectators(id)
                : 0;

        await base.OnDisconnectedAsync(exception);

        if (connection?.GameId is not Guid gameId)
        {
            return;
        }

        if (connection.IsSpectator)
        {
            var newCount = Registry.CountSpectators(gameId);

            if (newCount < oldCount)
            {
                await Notifier.SpectatorLeftAsync(
                    new SpectatorLeftEventDto(
                        gameId,
                        connection.UserId,
                        newCount,
                        Clock.GetUtcNow()));
                
                await PublishSpectatorCountAsync(
                    gameId,
                    CancellationToken.None
                );
            }

            return;
        }

        if (!Registry.HasGamePlayerConnection(
                connection.UserId,
                gameId))
        {
            Registry.MarkGameDisconnected(
                connection.UserId,
                gameId);

            await Notifier.PlayerDisconnectedAsync(
                new PlayerDisconnectedEventDto(
                    gameId,
                    connection.UserId,
                    Clock.GetUtcNow(),
                    ReconnectGracePeriod: true));
        }
    }

    private async Task PublishSpectatorCountAsync(
        Guid gameId,
        CancellationToken cancellationToken = default
    )
    {
        var game = await _games.GetByIdAsync(
            gameId,
            cancellationToken
        );

        if (game is null)
        {
            return;
        }

        var room = await _rooms.GetByIdAsync(
            game.RoomId,
            cancellationToken
        );

        if(room is null)
        {
            return;
        }

        var count = Registry.CountSpectators(gameId);

        await Notifier.RoomUpdatedAsync(
            new RoomUpdatedEventDto(
                room.Id,
                room.Status,
                await _rooms.GetActivePlayerCountAsync(
                    room.Id,
                    cancellationToken
                ),
                count,
                game.Id,
                room.HostUserId,
                Clock.GetUtcNow()
            ),
            cancellationToken
        );
    }
}