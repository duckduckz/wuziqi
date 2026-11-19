namespace CloudBoardArena.Infrastructure.Persistence.Repositories;

public sealed class RoomRepository : IRoomRepository
{
    private readonly ApplicationDbContext _dbContext;

    public RoomRepository(
        ApplicationDbContext dbContext)
    {
        _dbContext = dbContext;
    }


    public async Task<Room?> GetByIdAsync(
        Guid roomId,
        CancellationToken cancellationToken = default)
    {
        return await _dbContext.Rooms
            .SingleOrDefaultAsync(
                room => room.Id == roomId,
                cancellationToken);
    }


    public async Task<Room?> GetForJoinAsync(
        Guid roomId,
        CancellationToken cancellationToken = default)
    {
        // deliberately tracked.
        // the room xmin concurrency token must stay tracked.
        return await _dbContext.Rooms
            .SingleOrDefaultAsync(
                room => room.Id == roomId,
                cancellationToken);
    }


    public async Task<RoomPlayer?> GetActivePlayerAsync(
        Guid roomId,
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        return await _dbContext.RoomPlayers
            .SingleOrDefaultAsync(
                player =>
                    player.RoomId == roomId
                    && player.UserId == userId
                    && player.LeftAt == null,
                cancellationToken);
    }


    public async Task<IReadOnlyList<RoomPlayer>> GetActivePlayersAsync(
        Guid roomId,
        CancellationToken cancellationToken = default)
    {
        return await _dbContext.RoomPlayers
            .AsNoTracking()
            .Where(player =>
                player.RoomId == roomId
                && player.LeftAt == null)
            .OrderBy(player => player.JoinedAt)
            .ThenBy(player => player.Id)
            .ToListAsync(cancellationToken);
    }


    public async Task<int> GetActivePlayerCountAsync(
        Guid roomId,
        CancellationToken cancellationToken = default)
    {
        return await _dbContext.RoomPlayers
            .CountAsync(
                player =>
                    player.RoomId == roomId
                    && player.LeftAt == null,
                cancellationToken);
    }


    public async Task<bool> IsUserInRoomAsync(
        Guid roomId,
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        return await _dbContext.RoomPlayers
            .AnyAsync(
                player =>
                    player.RoomId == roomId
                    && player.UserId == userId
                    && player.LeftAt == null,
                cancellationToken);
    }


    public async Task<IReadOnlyList<RoomListItemReadModel>> GetRoomListAsync(
        RoomStatus? status,
        RoomVisibility? visibility,
        int skip,
        int take,
        CancellationToken cancellationToken = default)
    {
        var rooms = BuildRoomListQuery(
            status,
            visibility);
        
        var query =
            from room in rooms

            join user in _dbContext.Users.AsNoTracking()
                on room.HostUserId equals user.Id

            join profile in _dbContext.PlayerProfiles.AsNoTracking()
                on room.HostUserId equals profile.UserId
                into profileJoin

            from profile in profileJoin.DefaultIfEmpty()

            orderby room.Status,
                room.CreatedAt descending,
                room.Id

            select new RoomListItemReadModel(
                room.Id,
                room.Name,
                room.HostUserId,
                user.UserName ?? string.Empty,
                profile == null ? string.Empty : profile.DisplayName,
                room.Visibility,
                room.Status,
                room.AllowSpectators,
                _dbContext.RoomPlayers.Count(
                    player =>
                        player.RoomId == room.Id
                        && player.LeftAt == null),
                room.CreatedAt,
                room.PasswordHash != null,
                Room.MaxPlayers
                )
            {
                GameId = room.Visibility == RoomVisibility.Public
                && room.AllowSpectators ? _dbContext.Games
                                            .Where(game => game.RoomId == room.Id)
                                            .OrderByDescending(game=>game.StartedAt)
                                            .ThenByDescending(game=>game.Id)
                                            .Select(game => (Guid?)game.Id)
                                            .FirstOrDefault() 
                                        : null
            };

        return await query
            .Skip(skip)
            .Take(take)
            .ToListAsync(cancellationToken);
    }


    private IQueryable<Room> BuildRoomListQuery(
        RoomStatus? status,
        RoomVisibility? visibility)
    {
        var rooms =
            _dbContext.Rooms.AsNoTracking();


        if (status.HasValue)
        {
            rooms = rooms.Where(
                room => room.Status == status.Value);
        }
        else
        {
            // Hide closed rooms from the default lobby.
            rooms = rooms.Where(
                room => room.Status != RoomStatus.Closed);
        }


        if (visibility.HasValue)
        {
            rooms = rooms.Where(
                room => room.Visibility == visibility.Value);
        }


        return rooms;
    }

    public async Task<long> CountRoomListAsync(
        RoomStatus? status,
        RoomVisibility? visibility,
        CancellationToken cancellationToken = default)
    {
        return await BuildRoomListQuery(
                status,
                visibility)
            .LongCountAsync(cancellationToken);
    }

    public async Task<bool> HasActiveRoomAsync(
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        return await _dbContext.RoomPlayers
            .AsNoTracking()
            .AnyAsync(
                player =>
                    player.UserId == userId
                    && player.LeftAt == null,
                cancellationToken);
    }


    public Task LockRoomAsync(
        Guid roomId,
        CancellationToken cancellationToken = default
    )
    {
        return AcquireTransactionLockAsync(
            $"cloudboardarena:room:{roomId:N}",
            cancellationToken
        );
    }

    public Task LockUserMembershipAsync(
        Guid userId,
        CancellationToken cancellationToken = default
    )
    {
        return AcquireTransactionLockAsync(
            $"cloudboardarena:room-membership:{userId:N}",
            cancellationToken);
    }


    private async Task AcquireTransactionLockAsync(
        string resourceKey,
        CancellationToken cancellationToken)
    {
        var transaction =
            _dbContext.Database.CurrentTransaction
            ?? throw new InvalidOperationException(
                "Room locks require an active database transaction.");


        var hash = SHA256.HashData(
            Encoding.UTF8.GetBytes(resourceKey));

        var lockId =
            BinaryPrimitives.ReadInt64BigEndian(
                hash.AsSpan(0, 8));


        var connection =
            _dbContext.Database.GetDbConnection();


        await using var command =
            connection.CreateCommand();


        command.Transaction =
            transaction.GetDbTransaction();

        command.CommandText =
            "SELECT pg_advisory_xact_lock(@lock_id)";


        var parameter =
            command.CreateParameter();

        parameter.ParameterName = "lock_id";
        parameter.Value = lockId;

        command.Parameters.Add(parameter);


        await command.ExecuteScalarAsync(
            cancellationToken);
    }

    public async Task AddAsync(
        Room room,
        CancellationToken cancellationToken = default)
    {
        await _dbContext.Rooms.AddAsync(
            room,
            cancellationToken);
    }


    public async Task AddPlayerAsync(
        RoomPlayer roomPlayer,
        CancellationToken cancellationToken = default)
    {
        await _dbContext.RoomPlayers.AddAsync(
            roomPlayer,
            cancellationToken);
    }

}
