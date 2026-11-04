namespace CloudBoardArena.Infrastructure.Persistence.Repositories;

public sealed class SocialRepository : ISocialRepository
{
    private readonly ApplicationDbContext _dbContext;

    public SocialRepository(
        ApplicationDbContext dbContext)
    {
        _dbContext = dbContext;
    }


    public async Task<IReadOnlyList<FriendReadModel>> GetFriendsAsync(
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        var friendshipQuery =
            _dbContext.Friendships
                .AsNoTracking()
                .Where(friendship =>
                    friendship.UserAId == userId
                    || friendship.UserBId == userId)
                .Select(friendship => new
                {
                    FriendUserId =
                        friendship.UserAId == userId
                            ? friendship.UserBId
                            : friendship.UserAId,

                    friendship.CreatedAt
                });

        var query =
            from friendship in friendshipQuery

            join user in _dbContext.Users.AsNoTracking()
                on friendship.FriendUserId equals user.Id

            join profile in _dbContext.PlayerProfiles.AsNoTracking()
                on friendship.FriendUserId equals profile.UserId
                into profileJoin

            from profile in profileJoin.DefaultIfEmpty()

            orderby user.UserName

            select new FriendReadModel(
                friendship.FriendUserId,
                user.UserName ?? string.Empty,
                profile == null ? null : profile.DisplayName,
                profile == null ? null : profile.AvatarUrl,
                friendship.CreatedAt);

        return await query.ToListAsync(
            cancellationToken);
    }


    public async Task<IReadOnlyList<FriendRequestReadModel>>
        GetReceivedRequestsAsync(
            Guid userId,
            CancellationToken cancellationToken = default)
    {
        var query =
            from request in _dbContext.FriendRequests.AsNoTracking()

            where request.ReceiverUserId == userId

            join user in _dbContext.Users.AsNoTracking()
                on request.SenderUserId equals user.Id

            join profile in _dbContext.PlayerProfiles.AsNoTracking()
                on request.SenderUserId equals profile.UserId
                into profileJoin

            from profile in profileJoin.DefaultIfEmpty()

            orderby request.CreatedAt descending

            select new FriendRequestReadModel(
                request.Id,
                request.SenderUserId,
                user.UserName ?? string.Empty,
                profile == null ? null : profile.DisplayName,
                profile == null ? null : profile.AvatarUrl,
                request.Status,
                request.CreatedAt,
                request.RespondedAt);

        return await query.ToListAsync(
            cancellationToken);
    }


    public async Task<IReadOnlyList<FriendRequestReadModel>>
        GetSentRequestsAsync(
            Guid userId,
            CancellationToken cancellationToken = default)
    {
        var query =
            from request in _dbContext.FriendRequests.AsNoTracking()

            where request.SenderUserId == userId

            join user in _dbContext.Users.AsNoTracking()
                on request.ReceiverUserId equals user.Id

            join profile in _dbContext.PlayerProfiles.AsNoTracking()
                on request.ReceiverUserId equals profile.UserId
                into profileJoin

            from profile in profileJoin.DefaultIfEmpty()

            orderby request.CreatedAt descending

            select new FriendRequestReadModel(
                request.Id,
                request.ReceiverUserId,
                user.UserName ?? string.Empty,
                profile == null ? null : profile.DisplayName,
                profile == null ? null : profile.AvatarUrl,
                request.Status,
                request.CreatedAt,
                request.RespondedAt);

        return await query.ToListAsync(
            cancellationToken);
    }

    public async Task<FriendRequestParticipantsReadModel?>
        GetRequestParticipantsAsync(
            Guid requestId,
            CancellationToken cancellationToken = default)
    {
        return await _dbContext.FriendRequests
            .AsNoTracking()
            .Where(request => request.Id == requestId)
            .Select(request =>
                new FriendRequestParticipantsReadModel(
                    request.SenderUserId,
                    request.ReceiverUserId))
            .SingleOrDefaultAsync(cancellationToken);
    }

    public async Task<FriendRequest?> GetRequestAsync(
        Guid requestId,
        CancellationToken cancellationToken = default)
    {
        return await _dbContext.FriendRequests
            .SingleOrDefaultAsync(
                request => request.Id == requestId,
                cancellationToken);
    }


    public async Task<bool> PendingRequestExistsAsync(
        Guid firstUserId,
        Guid secondUserId,
        CancellationToken cancellationToken = default)
    {
        return await _dbContext.FriendRequests
            .AnyAsync(
                request =>
                    request.Status == FriendRequestStatus.Pending
                    &&
                    (
                        (
                            request.SenderUserId == firstUserId
                            && request.ReceiverUserId == secondUserId
                        )
                        ||
                        (
                            request.SenderUserId == secondUserId
                            && request.ReceiverUserId == firstUserId
                        )
                    ),
                cancellationToken);
    }


    public async Task<bool> FriendshipExistsAsync(
        Guid firstUserId,
        Guid secondUserId,
        CancellationToken cancellationToken = default)
    {
        var pair =
            FriendshipPair.Normalize(
                firstUserId,
                secondUserId);

        return await _dbContext.Friendships
            .AnyAsync(
                friendship =>
                    friendship.UserAId == pair.UserAId
                    && friendship.UserBId == pair.UserBId,
                cancellationToken);
    }


    public async Task<Friendship?> GetFriendshipAsync(
        Guid firstUserId,
        Guid secondUserId,
        CancellationToken cancellationToken = default)
    {
        var pair =
            FriendshipPair.Normalize(
                firstUserId,
                secondUserId);

        return await _dbContext.Friendships
            .SingleOrDefaultAsync(
                friendship =>
                    friendship.UserAId == pair.UserAId
                    && friendship.UserBId == pair.UserBId,
                cancellationToken);
    }


    public async Task<bool> IsBlockedAsync(
        Guid firstUserId,
        Guid secondUserId,
        CancellationToken cancellationToken = default)
    {
        return await _dbContext.UserBlocks
            .AnyAsync(
                block =>
                    (
                        block.BlockerUserId == firstUserId
                        && block.BlockedUserId == secondUserId
                    )
                    ||
                    (
                        block.BlockerUserId == secondUserId
                        && block.BlockedUserId == firstUserId
                    ),
                cancellationToken);
    }


    public async Task<UserBlock?> GetBlockAsync(
        Guid blockerUserId,
        Guid blockedUserId,
        CancellationToken cancellationToken = default)
    {
        return await _dbContext.UserBlocks
            .SingleOrDefaultAsync(
                block =>
                    block.BlockerUserId == blockerUserId
                    && block.BlockedUserId == blockedUserId,
                cancellationToken);
    }

    public async Task<IReadOnlyList<BlockedUserReadModel>>
        GetBlockedUsersAsync(
            Guid userId,
            CancellationToken cancellationToken = default)
    {
        var query =
            from block in _dbContext.UserBlocks.AsNoTracking()

            where block.BlockerUserId == userId

            join user in _dbContext.Users.AsNoTracking()
                on block.BlockedUserId equals user.Id

            join profile in _dbContext.PlayerProfiles.AsNoTracking()
                on block.BlockedUserId equals profile.UserId
                into profileJoin

            from profile in profileJoin.DefaultIfEmpty()

            orderby block.CreatedAt descending,
                block.BlockedUserId

            select new BlockedUserReadModel(
                block.BlockedUserId,
                user.UserName ?? string.Empty,
                profile == null ? null : profile.DisplayName,
                profile == null ? null : profile.AvatarUrl,
                block.CreatedAt);


        return await query.ToListAsync(
            cancellationToken);
    }


    public async Task AddFriendRequestAsync(
        FriendRequest request,
        CancellationToken cancellationToken = default)
    {
        await _dbContext.FriendRequests.AddAsync(
            request,
            cancellationToken);
    }


    public async Task AddFriendshipAsync(
        Friendship friendship,
        CancellationToken cancellationToken = default)
    {
        await _dbContext.Friendships.AddAsync(
            friendship,
            cancellationToken);
    }


    public async Task AddBlockAsync(
        UserBlock block,
        CancellationToken cancellationToken = default)
    {
        await _dbContext.UserBlocks.AddAsync(
            block,
            cancellationToken);
    }


    public void RemoveFriendship(
        Friendship friendship)
    {
        _dbContext.Friendships.Remove(
            friendship);
    }


    public void RemoveBlock(
        UserBlock block)
    {
        _dbContext.UserBlocks.Remove(
            block);
    }


    public async Task<int> CancelPendingRequestsBetweenAsync(
        Guid firstUserId,
        Guid secondUserId,
        DateTimeOffset now,
        CancellationToken cancellationToken = default)
    {
        var requests =
            await _dbContext.FriendRequests
                .Where(request =>
                    request.Status == FriendRequestStatus.Pending
                    &&
                    (
                        (
                            request.SenderUserId == firstUserId
                            && request.ReceiverUserId == secondUserId
                        )
                        ||
                        (
                            request.SenderUserId == secondUserId
                            && request.ReceiverUserId == firstUserId
                        )
                    ))
                .ToListAsync(cancellationToken);

        foreach (var request in requests)
        {
            request.Cancel(now);
        }

        return requests.Count;
    }

    public async Task LockPairAsync(
        Guid firstUserId,
        Guid secondUserId,
        CancellationToken cancellationToken = default)
    {
        var transaction =
            _dbContext.Database.CurrentTransaction
            ?? throw new InvalidOperationException(
                "Social pair locks require an active database transaction.");


        var pair = FriendshipPair.Normalize(
            firstUserId,
            secondUserId);


        // Both A-B and B-A produce the same key.
        var pairKey =
            $"cloudboardarena:social:{pair.UserAId:N}:{pair.UserBId:N}";


        // Deterministic 64-bit advisory lock identifier.
        var hash = SHA256.HashData(
            Encoding.UTF8.GetBytes(pairKey));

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
}
