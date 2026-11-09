namespace CloudBoardArena.Api.Realtime.Services;

public sealed record ConnectionInfo(
    Guid UserId,
    PresenceStatus Status,
    Guid? GameId,
    bool IsSpectator,
    Guid? RoomId);

public sealed record ConnectionExit(
    ConnectionInfo Connection,
    bool IsFullyOffline,
    PresenceSnapshot NewPresence);

public sealed class ConnectionRegistry : 
    IPresenceReader, ISpectatorCountReader, IGameSpectatorReader
{
    private readonly object _sync = new();

    private readonly Dictionary<string, ConnectionInfo>
        _connections = new();

    private readonly Dictionary<Guid, DateTimeOffset>
        _lastSeen = new();

    private readonly HashSet<(Guid UserId, Guid GameId)>
        _disconnectedPlayers = new();

    private readonly TimeProvider _clock;

    private readonly Dictionary<string, Queue<DateTimeOffset>>
        _hubCalls = new();

    public ConnectionRegistry(TimeProvider clock)
    {
        _clock = clock;
    }

    public PresenceSnapshot Connect(
        string connectionId,
        Guid userId)
    {
        lock (_sync)
        {
            _connections[connectionId] = new ConnectionInfo(
                userId,
                PresenceStatus.Online,
                null,
                false,
                null);

            return GetSnapshot(userId);
        }
    }

    public ConnectionInfo? GetConnection(string connectionId)
    {
        lock (_sync)
        {
            return _connections.GetValueOrDefault(connectionId);
        }
    }

    public PresenceSnapshot SetLocation(
        string connectionId,
        PresenceStatus status,
        Guid? gameId = null,
        bool isSpectator = false,
        Guid? roomId = null)
    {
        lock (_sync)
        {
            if (!_connections.TryGetValue(
                    connectionId, out var connection))
            {
                throw new InvalidOperationException(
                    "SignalR connection is not registered.");
            }

            _connections[connectionId] = connection with
            {
                Status = status,
                GameId = gameId,
                IsSpectator = isSpectator,
                RoomId = roomId
            };

            return GetSnapshot(connection.UserId);
        }
    }

    public ConnectionExit? Disconnect(string connectionId)
    {


        lock (_sync)
        {
            if (!_connections.Remove(
                    connectionId, out var removed))
            {
                return null;
            }

            _hubCalls.Remove(connectionId);

            var stillOnline = _connections.Values.Any(
                x => x.UserId == removed.UserId);

            if (!stillOnline)
            {
                _lastSeen[removed.UserId] = _clock.GetUtcNow();
            }

            return new ConnectionExit(
                removed,
                !stillOnline,
                GetSnapshot(removed.UserId));
        }
    }

    public bool HasGamePlayerConnection(
        Guid userId,
        Guid gameId)
    {
        lock (_sync)
        {
            return _connections.Values.Any(x =>
                x.UserId == userId
                && x.GameId == gameId
                && !x.IsSpectator);
        }
    }

    public int CountSpectators(Guid gameId)
    {
        lock (_sync)
        {
            return _connections.Values
                .Where(x =>
                    x.GameId == gameId
                    && x.IsSpectator)
                .Select(x => x.UserId)
                .Distinct()
                .Count();
        }
    }

    public int GetSpectatorCount(Guid gameId)
    {
        return CountSpectators(gameId);
    }

    public void MarkGameDisconnected(
        Guid userId,
        Guid gameId)
    {
        lock (_sync)
        {
            _disconnectedPlayers.Add((userId, gameId));
        }
    }

    public bool ConsumeGameReconnection(
        Guid userId,
        Guid gameId)
    {
        lock (_sync)
        {
            return _disconnectedPlayers.Remove(
                (userId, gameId));
        }
    }

    public Task<PresenceSnapshot> GetStatusAsync(
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();

        lock (_sync)
        {
            return Task.FromResult(GetSnapshot(userId));
        }
    }

    public Task<IReadOnlyDictionary<Guid, PresenceSnapshot>>
        GetStatusesAsync(
            IEnumerable<Guid> userIds,
            CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();

        lock (_sync)
        {
            IReadOnlyDictionary<Guid, PresenceSnapshot> result =
                userIds.Distinct().ToDictionary(
                    id => id,
                    GetSnapshot);

            return Task.FromResult(result);
        }
    }

    public Task<IReadOnlyList<Guid>> GetOnlineUserIdsAsync(
        CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();

        lock (_sync)
        {
            IReadOnlyList<Guid> userIds =
                _connections.Values
                    .Select(connection => connection.UserId)
                    .Distinct()
                    .ToArray();

            return Task.FromResult(userIds);
        }
    }

    private PresenceSnapshot GetSnapshot(Guid userId)
    {
        // enums numeric order matches presence priority: Playing > InRoom > InLobby > Online > Offline.

        var states = _connections.Values
            .Where(x => x.UserId == userId)
            .Select(x => x.Status)
            .ToArray();

        var status = states.Length == 0
            ? PresenceStatus.Offline
            : states.Max();

        _lastSeen.TryGetValue(
            userId, out var lastSeen);

        return new PresenceSnapshot(
            userId,
            status,
            lastSeen == default ? null : lastSeen);
    }

    public IReadOnlyList<string> RemoveRoomSubscriptions(
        Guid userId,
        Guid roomId)
    {
        lock (_sync)
        {
            var connectionIds = _connections
                .Where(x =>
                    x.Value.UserId == userId
                    && x.Value.RoomId == roomId)
                .Select(x => x.Key)
                .ToArray();

            foreach (var connectionId in connectionIds)
            {
                var current = _connections[connectionId];

                _connections[connectionId] = current with
                {
                    RoomId = null,
                    Status = PresenceStatus.InLobby
                };
            }

            return connectionIds;
        }
    }

    // remove all signalr subscriptions when a room closes
    public IReadOnlyList<string> RemoveAllRoomSubscriptions(
        Guid roomId)
    {
        lock (_sync)
        {
            var connectionIds = _connections
                .Where(entry =>
                    entry.Value.RoomId == roomId)
                .Select(entry => entry.Key)
                .ToArray();

            foreach (var connectionId in connectionIds)
            {
                var current = _connections[connectionId];

                _connections[connectionId] = current with
                {
                    RoomId = null,
                    Status = PresenceStatus.InLobby
                };
            }

            return connectionIds;
        }
    }

    public bool IsSpectating(Guid userId, Guid gameId)
    {
        lock (_sync)
        {
            return _connections.Values.Any(connection =>
                connection.UserId == userId
                && connection.GameId == gameId
                && connection.IsSpectator);
        }
    }

    public bool TryConsumeHubCall(string connectionId)
    {
        lock (_sync)
        {
            if (!_connections.ContainsKey(connectionId))
            {
                return false;
            }

            var now = _clock.GetUtcNow();

            if (!_hubCalls.TryGetValue(
                connectionId,
                out var calls))
            {
                calls = new Queue<DateTimeOffset>();

                _hubCalls[connectionId] = calls;
            }

            // remove calls older than 10 seconds.
            while (calls.Count > 0
                && now - calls.Peek()
                    >= TimeSpan.FromSeconds(10))
            {
                calls.Dequeue();
            }

            if (calls.Count >= 8)
            {
                return false;
            }

            calls.Enqueue(now);

            return true;
        }
    }
}