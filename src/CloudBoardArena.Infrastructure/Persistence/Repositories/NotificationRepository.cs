namespace CloudBoardArena.Infrastructure.Persistence.Repositories;

public sealed class NotificationRepository
    : INotificationRepository
{
    private readonly ApplicationDbContext _dbContext;

    public NotificationRepository(
        ApplicationDbContext dbContext)
    {
        _dbContext = dbContext;
    }


    public async Task<IReadOnlyList<NotificationReadModel>>
        GetNotificationsAsync(
            Guid userId,
            bool unreadOnly,
            int skip,
            int take,
            CancellationToken cancellationToken = default)
    {
        var notifications =
            _dbContext.Notifications
                .AsNoTracking()
                .Where(notification =>
                    notification.UserId == userId);

        if (unreadOnly)
        {
            notifications = notifications.Where(
                notification =>
                    notification.ReadAt == null);
        }

        return await notifications
            .OrderByDescending(
                notification =>
                    notification.CreatedAt)
            .Skip(skip)
            .Take(take)
            .Select(notification =>
                new NotificationReadModel(
                    notification.Id,
                    notification.Type,
                    notification.Title,
                    notification.Message,
                    notification.RelatedEntityId,
                    notification.CreatedAt,
                    notification.ReadAt))
            .ToListAsync(cancellationToken);
    }


    public async Task<int> GetUnreadCountAsync(
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        return await _dbContext.Notifications
            .CountAsync(
                notification =>
                    notification.UserId == userId
                    && notification.ReadAt == null,
                cancellationToken);
    }


    public async Task<Notification?> GetByIdAsync(
        Guid notificationId,
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        return await _dbContext.Notifications
            .SingleOrDefaultAsync(
                notification =>
                    notification.Id == notificationId
                    && notification.UserId == userId,
                cancellationToken);
    }


    public async Task AddAsync(
        Notification notification,
        CancellationToken cancellationToken = default)
    {
        await _dbContext.Notifications.AddAsync(
            notification,
            cancellationToken);
    }


    public async Task<int> MarkAllReadAsync(
        Guid userId,
        DateTimeOffset now,
        CancellationToken cancellationToken = default)
    {
        var notifications =
            await _dbContext.Notifications
                .Where(notification =>
                    notification.UserId == userId
                    && notification.ReadAt == null)
                .ToListAsync(cancellationToken);

        foreach (var notification in notifications)
        {
            notification.MarkRead(now);
        }

        return notifications.Count;
    }

    public async Task<long> CountNotificationsAsync(
        Guid userId,
        bool unreadOnly,
        CancellationToken ct = default)
    {
        return await _dbContext.Notifications
            .AsNoTracking()
            .LongCountAsync(
                notification =>
                    notification.UserId == userId
                    && (!unreadOnly || notification.ReadAt == null),
                ct);
    }

    public async Task<Notification?> GetLatestByRelatedAsync(
        Guid userId,
        NotificationType type,
        Guid relatedEntityId,
        CancellationToken ct = default)
    {
        return await _dbContext.Notifications
            .AsNoTracking()
            .Where(x =>
                x.UserId == userId
                && x.Type == type
                && x.RelatedEntityId == relatedEntityId)
            .OrderByDescending(x => x.CreatedAt)
            .ThenByDescending(x => x.Id)
            .FirstOrDefaultAsync(ct);
    }
}
