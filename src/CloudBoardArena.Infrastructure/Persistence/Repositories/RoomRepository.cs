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
        var rooms = _dbContext.Rooms
            .AsNoTracking()
            .AsQueryable();

        if (status.HasValue)
        {
            rooms = rooms.Where(
                room => room.Status == status.Value);
        }

        if (visibility.HasValue)
        {
            rooms = rooms.Where(
                room => room.Visibility == visibility.Value);
        }

        var query =
            from room in rooms

            join user in _dbContext.Users.AsNoTracking()
                on room.HostUserId equals user.Id

            join profile in _dbContext.PlayerProfiles.AsNoTracking()
                on room.HostUserId equals profile.UserId
                into profileJoin

            from profile in profileJoin.DefaultIfEmpty()

            orderby room.Status,
                room.CreatedAt descending

            select new RoomListItemReadModel(
                room.Id,
                room.Name,
                room.HostUserId,
                user.UserName ?? string.Empty,
                profile == null
                    ? null
                    : profile.DisplayName,
                room.Visibility,
                room.Status,
                room.AllowSpectators,
                _dbContext.RoomPlayers.Count(
                    player =>
                        player.RoomId == room.Id
                        && player.LeftAt == null),
                room.CreatedAt);

        return await query
            .Skip(skip)
            .Take(take)
            .ToListAsync(cancellationToken);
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
