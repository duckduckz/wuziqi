namespace CloudBoardArena.Infrastructure.Persistence.Repositories;

public sealed class GameInviteRepository
    : IGameInviteRepository
{
    private readonly ApplicationDbContext _dbContext;

    public GameInviteRepository(
        ApplicationDbContext dbContext)
    {
        _dbContext = dbContext;
    }


    public async Task<GameInvite?> GetByIdAsync(
        Guid inviteId,
        CancellationToken cancellationToken = default)
    {
        return await _dbContext.GameInvites
            .SingleOrDefaultAsync(
                invite => invite.Id == inviteId,
                cancellationToken);
    }


    public async Task<IReadOnlyList<GameInviteReadModel>>
        GetPendingForUserAsync(
            Guid inviteeUserId,
            DateTimeOffset now,
            CancellationToken cancellationToken = default)
    {
        var query =
            from invite in _dbContext.GameInvites.AsNoTracking()

            join room in _dbContext.Rooms.AsNoTracking()
                on invite.RoomId equals room.Id

            where
                room.Status == RoomStatus.Waiting
                && invite.InviteeUserId == inviteeUserId
                && invite.Status == GameInviteStatus.Pending
                && (
                    invite.ExpiresAt == null
                    || invite.ExpiresAt > now
                )

            join user in _dbContext.Users.AsNoTracking()
                on invite.InviterUserId equals user.Id

            join profile in _dbContext.PlayerProfiles.AsNoTracking()
                on invite.InviterUserId equals profile.UserId
                into profileJoin

            from profile in profileJoin.DefaultIfEmpty()

            orderby invite.CreatedAt descending

            select new GameInviteReadModel(
                invite.Id,
                invite.InviterUserId,
                user.UserName ?? string.Empty,
                profile == null ? null : profile.DisplayName,
                profile == null ? null : profile.AvatarUrl,
                invite.RoomId,
                invite.Status,
                invite.CreatedAt,
                invite.ExpiresAt);

        return await query.ToListAsync(
            cancellationToken);
    }


    public async Task<bool> PendingInviteExistsAsync(
        Guid inviterUserId,
        Guid inviteeUserId,
        Guid roomId,
        DateTimeOffset now,
        CancellationToken cancellationToken = default)
    {
        return await _dbContext.GameInvites
            .AnyAsync(
                invite =>
                    invite.InviterUserId == inviterUserId
                    && invite.InviteeUserId == inviteeUserId
                    && invite.RoomId == roomId
                    && invite.Status == GameInviteStatus.Pending
                    &&
                    (
                        invite.ExpiresAt == null
                        || invite.ExpiresAt > now
                    ),
                cancellationToken);
    }

    public async Task<GameInviteParticipantsReadModel?>
        GetParticipantsAsync(
            Guid inviteId,
            CancellationToken ct = default
        )
    {
        return await _dbContext.GameInvites
            .AsNoTracking()
            .Where(x => x.Id == inviteId)
            .Select(x => new GameInviteParticipantsReadModel(
                x.InviterUserId,
                x.InviteeUserId,
                x.RoomId
            ))
            .SingleOrDefaultAsync(ct);
    }

    public async Task<IReadOnlyList<Guid>>
        GetExpiredPendingIdsAsync(
            DateTimeOffset now,
            int take,
            CancellationToken ct = default
        )
    {
        return await _dbContext.GameInvites
            .AsNoTracking()
            .Where(x =>
                x.Status == GameInviteStatus.Pending
                && x.ExpiresAt != null
                && x.ExpiresAt <= now)
            .OrderBy(x => x.ExpiresAt)
            .Select(x => x.Id)
            .Take(take)
            .ToListAsync(ct);
    }

    public async Task LockInviteAsync(
        Guid inviteId,
        CancellationToken ct = default
    )
    {
        var transaction =
            _dbContext.Database.CurrentTransaction ?? throw new InvalidOperationException(
                "invitation locking requires a transaction"
            );

        var key = $"cloudboardarena:invite:{inviteId:N}";
        var hash = SHA256.HashData(Encoding.UTF8.GetBytes(key));

        var lockId =
            BinaryPrimitives.ReadInt64BigEndian(hash.AsSpan(0, 8));

        var connection =
            _dbContext.Database.GetDbConnection();

        await using var command = connection.CreateCommand();
        command.Transaction = transaction.GetDbTransaction();
        command.CommandText = "SELECT pg_advisory_xact_lock(@lock_id)";

        var parameter = command.CreateParameter();

        parameter.ParameterName = "lock_id";
        parameter.Value = lockId;

        command.Parameters.Add(parameter);
        await command.ExecuteScalarAsync(ct);

    }


    public async Task<bool> HasPendingInviteForRoomAsync(
        Guid roomId,
        Guid inviteeUserId,
        DateTimeOffset now,
        CancellationToken cancellationToken = default)
    {
        return await _dbContext.GameInvites
            .AsNoTracking()
            .AnyAsync(invite =>
                invite.RoomId == roomId
                && invite.InviteeUserId == inviteeUserId
                && invite.Status == GameInviteStatus.Pending
                && (
                    invite.ExpiresAt == null
                    || invite.ExpiresAt > now
                ),
                cancellationToken);
    }


    public Task<long> CountSentAsync(
        Guid inviterUserId,
        CancellationToken ct = default)
    {
        return _dbContext.GameInvites
            .AsNoTracking()
            .LongCountAsync(
                invite => invite.InviterUserId == inviterUserId,
                ct);
    }

    public async Task<IReadOnlyList<SentGameInviteReadModel>>
        GetSentAsync(
            Guid inviterUserId,
            int skip,
            int take,
            CancellationToken ct = default)
    {
        var query =
            from invite in _dbContext.GameInvites.AsNoTracking()

            where invite.InviterUserId == inviterUserId

            join user in _dbContext.Users.AsNoTracking()
                on invite.InviteeUserId equals user.Id

            join profile in
                _dbContext.PlayerProfiles.AsNoTracking()
                on invite.InviteeUserId equals profile.UserId
                into profileJoin

            from profile in profileJoin.DefaultIfEmpty()

            orderby invite.CreatedAt descending,
                invite.Id descending

            select new SentGameInviteReadModel(
                invite.Id,
                invite.InviteeUserId,
                user.UserName ?? string.Empty,
                profile == null ? null : profile.DisplayName,
                profile == null ? null : profile.AvatarUrl,
                invite.RoomId,
                invite.Status,
                invite.CreatedAt,
                invite.ExpiresAt,
                invite.RespondedAt);

        return await query
            .Skip(skip)
            .Take(take)
            .ToListAsync(ct);
    }

    public Task<int> CancelPendingForRoomAsync(
        Guid roomId,
        DateTimeOffset now,
        Guid? excludeInviteId = null,
        CancellationToken ct = default)
    {
        // called inside an existing transaction.
        if (_dbContext.Database.CurrentTransaction is null)
        {
            throw new InvalidOperationException(
                "Cancelling room invitations requires a transaction.");
        }

        return _dbContext.GameInvites
            .Where(invite =>
                invite.RoomId == roomId
                && invite.Status == GameInviteStatus.Pending
                && (
                    !excludeInviteId.HasValue
                    || invite.Id != excludeInviteId.Value
                ))
            .ExecuteUpdateAsync(
                setters => setters
                    .SetProperty(
                        invite => invite.Status,
                        GameInviteStatus.Cancelled)
                    .SetProperty(
                        invite => invite.RespondedAt,
                        (DateTimeOffset?)now),
                ct);
    }


    public async Task AddAsync(
        GameInvite invite,
        CancellationToken cancellationToken = default)
    {
        await _dbContext.GameInvites.AddAsync(
            invite,
            cancellationToken);
    }
}
