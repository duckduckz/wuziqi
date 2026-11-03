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

            where
                invite.InviteeUserId == inviteeUserId
                && invite.Status == GameInviteStatus.Pending
                &&
                (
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


    public async Task AddAsync(
        GameInvite invite,
        CancellationToken cancellationToken = default)
    {
        await _dbContext.GameInvites.AddAsync(
            invite,
            cancellationToken);
    }
}
