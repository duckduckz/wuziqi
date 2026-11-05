namespace CloudBoardArena.Application.Common.Abstractions;

public interface INotificationRepository
{
    Task<IReadOnlyList<NotificationReadModel>> GetNotificationsAsync(
        Guid userId,
        bool unreadOnly,
        int skip,
        int take,
        CancellationToken cancellationToken = default);

    Task<int> GetUnreadCountAsync(
        Guid userId,
        CancellationToken cancellationToken = default);

    Task<Notification> GetByIdAsync(
        Guid notificationId,
        Guid userId,
        CancellationToken cancellationToken = default);

    Task AddAsync(
        Notification notification,
        CancellationToken cancellationToken = default);

    Task<int> MarkAllReadAsync(
        Guid userId,
        DateTimeOffset now,
        CancellationToken cancellationToken = default);

    Task<long> CountNotificationsAsync(
        Guid userId,
        bool unreadOnly,
        CancellationToken cancellationToken = default);

    Task<Notification> GetLatestByRelatedAsync(
        Guid userId,
        NotificationType type,
        Guid relatedEntityId,
        CancellationToken cancellationToken = default);
}
