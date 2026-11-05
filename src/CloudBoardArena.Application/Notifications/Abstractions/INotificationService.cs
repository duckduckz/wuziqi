namespace CloudBoardArena.Application.Notifications.Abstractions;

public interface INotificationService
{
    Task<PagedResult<NotificationReadModel>> GetAsync(
        bool unreadOnly,
        PageRequest page,
        CancellationToken ct = default
    );

    Task<int> GetUnreadCountAsync(
        CancellationToken ct = default
    );

    Task MarkReadAsync(
        Guid notificationId,
        CancellationToken ct = default);

    Task<int> MarkAllReadAsync(
        CancellationToken ct = default);
}
