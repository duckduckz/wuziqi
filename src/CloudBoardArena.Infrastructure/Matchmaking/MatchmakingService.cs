namespace CloudBoardArena.Infrastructure.Matchmaking;

public sealed class MatchmakingService : IMatchmakingService
{
    private const long QueueLockId = 7349201826L;

    private static readonly TimeSpan TicketLifetime =
        TimeSpan.FromSeconds(90);

    private readonly ApplicationDbContext _db;
    private readonly IRoomRepository _rooms;
    private readonly ICurrentUser _currentUser;
    private readonly TimeProvider _clock;

    public MatchmakingService(
        ApplicationDbContext db,
        IRoomRepository rooms,
        ICurrentUser currentUser,
        TimeProvider clock)
    {
        _db = db;
        _rooms = rooms;
        _currentUser = currentUser;
        _clock = clock;
    }

    public async Task<MatchmakingSnapshot> StartSearchAsync(
        CancellationToken ct = default)
    {
        var userId = GetUserId();
        var now = _clock.GetUtcNow();

        await using var transaction =
            await _db.Database.BeginTransactionAsync(ct);

        await LockQueueAsync(ct);

        var ticket = await _db.MatchmakingTickets
            .SingleOrDefaultAsync(
                x => x.UserId == userId,
                ct);

        // Recover an already-created active match.
        if (ticket?.GameId is Guid existingGameId
            && await IsActiveMatchAsync(
                userId,
                existingGameId,
                ct))
        {
            return Matched(ticket);
        }

        // Repeated start requests are idempotent.
        if (ticket is not null && ticket.IsSearching(now))
        {
            ticket.Renew(now, now.Add(TicketLifetime));

            await _db.SaveChangesAsync(ct);
            await transaction.CommitAsync(ct);

            return Searching();
        }

        // Lock membership before checking and creating rooms.
        await _rooms.LockUserMembershipAsync(userId, ct);

        if (await _rooms.HasActiveRoomAsync(userId, ct))
        {
            throw AppException.Conflict(
                ErrorCodes.AlreadyInRoom,
                "Leave your current room before searching.");
        }

        if (ticket is null)
        {
            ticket = new MatchmakingTicket(
                userId,
                now,
                now.Add(TicketLifetime));

            await _db.MatchmakingTickets.AddAsync(
                ticket, ct);
        }
        else
        {
            ticket.BeginSearch(
                now,
                now.Add(TicketLifetime));
        }

        // find the oldest eligible waiting player.
        var candidates = await _db.MatchmakingTickets
            .Where(x =>
                x.UserId != userId
                && x.GameId == null
                && x.ExpiresAt > now)
            .OrderBy(x => x.StartedAt)
            .ThenBy(x => x.UserId)
            .ToListAsync(ct);

        foreach (var candidate in candidates)
        {

            await _rooms.LockUserMembershipAsync(
                candidate.UserId, ct);

            if (await _rooms.HasActiveRoomAsync(
                candidate.UserId, ct))
            {
                candidate.Cancel(now);
                continue;
            }

            var roomId = Guid.NewGuid();
            var gameId = Guid.NewGuid();

            var room = new Room(
                roomId,
                candidate.UserId,
                "Quick Match",
                RoomVisibility.Public,
                now,
                allowSpectators: false);

            var firstPlayer = new RoomPlayer(
                Guid.NewGuid(),
                roomId,
                candidate.UserId,
                now);

            var secondPlayer = new RoomPlayer(
                Guid.NewGuid(),
                roomId,
                userId,
                now);

            var game = new Game(
                gameId,
                roomId,
                candidate.UserId,
                userId,
                now);

            room.MarkPlaying(now);

            await _db.Rooms.AddAsync(room, ct);

            await _db.RoomPlayers.AddRangeAsync(
                new[] { firstPlayer, secondPlayer },
                ct);

            await _db.Games.AddAsync(game, ct);

            candidate.Match(roomId, gameId);
            ticket.Match(roomId, gameId);


            await _db.SaveChangesAsync(ct);
            await transaction.CommitAsync(ct);

            return new MatchmakingSnapshot(
                "matched",
                roomId,
                gameId,
                MatchCreated: true);
        }

        // no opponent available yet.
        await _db.SaveChangesAsync(ct);
        await transaction.CommitAsync(ct);

        return Searching();
    }

    public async Task<MatchmakingSnapshot> GetStatusAsync(
        CancellationToken ct = default)
    {
        var userId = GetUserId();
        var now = _clock.GetUtcNow();

        await using var transaction =
            await _db.Database.BeginTransactionAsync(ct);

        await LockQueueAsync(ct);

        var ticket = await _db.MatchmakingTickets
            .SingleOrDefaultAsync(
                x => x.UserId == userId,
                ct);

        if (ticket is null)
        {
            return Idle();
        }

        if (ticket.GameId is Guid gameId)
        {
            if (await IsActiveMatchAsync(
                userId, gameId, ct))
            {
                return Matched(ticket);
            }

            return Idle();
        }

        if (!ticket.IsSearching(now))
        {
            return Idle();
        }

        ticket.Renew(now, now.Add(TicketLifetime));

        await _db.SaveChangesAsync(ct);
        await transaction.CommitAsync(ct);

        return Searching();
    }

    public async Task<MatchmakingSnapshot> CancelSearchAsync(
        CancellationToken ct = default)
    {
        var userId = GetUserId();
        var now = _clock.GetUtcNow();

        await using var transaction =
            await _db.Database.BeginTransactionAsync(ct);

        await LockQueueAsync(ct);

        var ticket = await _db.MatchmakingTickets
            .SingleOrDefaultAsync(
                x => x.UserId == userId,
                ct);

        if (ticket is null)
        {
            return Idle();
        }

        if (ticket.GameId is Guid gameId)
        {
            return await IsActiveMatchAsync(userId, gameId, ct)
                ? Matched(ticket)
                : Idle();
        }

        ticket.Cancel(now);

        await _db.SaveChangesAsync(ct);
        await transaction.CommitAsync(ct);

        return Idle();
    }

    private async Task<bool> IsActiveMatchAsync(
        Guid userId,
        Guid gameId,
        CancellationToken ct)
    {
        var isActiveGame = await _db.Games
            .AsNoTracking()
            .AnyAsync(
                g => g.Id == gameId
                    && g.Status == GameStatus.Active,
                ct);

        if (!isActiveGame)
        {
            return false;
        }

        return await _db.RoomPlayers
            .AsNoTracking()
            .AnyAsync(
                p => p.UserId == userId
                    && p.LeftAt == null
                    && _db.Games.Any(
                        g => g.Id == gameId
                            && g.RoomId == p.RoomId),
                ct);
    }

    private async Task LockQueueAsync(
        CancellationToken ct)
    {
        var transaction = _db.Database.CurrentTransaction
            ?? throw new InvalidOperationException(
                "Queue locking requires a transaction.");

        var connection = _db.Database.GetDbConnection();

        await using var command =
            connection.CreateCommand();

        command.Transaction =
            transaction.GetDbTransaction();

        command.CommandText =
            "SELECT pg_advisory_xact_lock(@lock_id)";

        var parameter = command.CreateParameter();

        parameter.ParameterName = "lock_id";
        parameter.Value = QueueLockId;

        command.Parameters.Add(parameter);

        await command.ExecuteScalarAsync(ct);
    }

    private Guid GetUserId()
    {
        if (!_currentUser.IsAuthenticated
            || _currentUser.UserId == Guid.Empty)
        {
            throw AppException.Unauthorized(
                ErrorCodes.Unauthorized,
                "Authentication is required.");
        }

        return _currentUser.UserId;
    }

    private static MatchmakingSnapshot Idle() =>
        new("idle", null, null);

    private static MatchmakingSnapshot Searching() =>
        new("searching", null, null);

    private static MatchmakingSnapshot Matched(
        MatchmakingTicket ticket) =>
        new("matched", ticket.RoomId, ticket.GameId);
}