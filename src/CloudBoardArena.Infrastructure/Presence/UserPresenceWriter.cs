namespace CloudBoardArena.Infrastructure.Presence;

public sealed class UserPresenceWriter : IUserPresenceWriter
{
    private readonly ApplicationDbContext _dbContext;

    public UserPresenceWriter(
        ApplicationDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task SetLastSeenAsync(
        Guid userId,
        DateTimeOffset lastSeenAt,
        CancellationToken cancellationToken = default)
    {
        await _dbContext.Users
            .Where(user => user.Id == userId && user.DeletedAt == null)
            .ExecuteUpdateAsync(
                setters => setters.SetProperty(
                    user => user.LastSeenAt,
                    (DateTimeOffset?)lastSeenAt),
                cancellationToken);
    }
}