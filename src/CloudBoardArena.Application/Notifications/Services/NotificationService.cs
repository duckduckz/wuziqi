namespace CloudBoardArena.Application.Notifications.Services;

public sealed class NotificationService
    : INotificationService
{
    private readonly INotificationRepository _repository;
    private readonly ICurrentUser _currentUser;
    private readonly IUnitOfWork _unitOfWork;
    private readonly TimeProvider _clock;

    public NotificationService(
        INotificationRepository repository,
        ICurrentUser currentUser,
        IUnitOfWork unitOfWork,
        TimeProvider clock)
    {
        _repository = repository;
        _currentUser = currentUser;
        _unitOfWork = unitOfWork;
        _clock = clock;
    }

    public async Task<PagedResult<NotificationReadModel>>
        GetAsync(
            bool unreadOnly,
            PageRequest page,
            CancellationToken ct = default)
    {
        ArgumentNullException.ThrowIfNull(page);

        var userId = GetCurrentUserId();

        var total = await _repository.CountNotificationsAsync(
            userId, unreadOnly, ct);

        var items = await _repository.GetNotificationsAsync(
            userId,
            unreadOnly,
            page.Skip,
            page.Take,
            ct);

        return new PagedResult<NotificationReadModel>(
            items,
            page.Page,
            page.PageSize,
            total);
    }

    public Task<int> GetUnreadCountAsync(
        CancellationToken ct = default)
    {
        return _repository.GetUnreadCountAsync(
            GetCurrentUserId(), ct);
    }

    public async Task MarkReadAsync(
        Guid notificationId,
        CancellationToken ct = default)
    {
        var notification = await _repository.GetByIdAsync(
            notificationId,
            GetCurrentUserId(),
            ct);

        if (notification is null)
        {
            throw AppException.NotFound(
                ErrorCodes.NotificationNotFound,
                "Notification was not found.");
        }

        notification.MarkRead(_clock.GetUtcNow());

        await _unitOfWork.SaveChangesAsync(ct);
    }

    public async Task<int> MarkAllReadAsync(
        CancellationToken ct = default)
    {
        var count = await _repository.MarkAllReadAsync(
            GetCurrentUserId(),
            _clock.GetUtcNow(),
            ct);

        if (count > 0)
        {
            await _unitOfWork.SaveChangesAsync(ct);
        }

        return count;
    }

    private Guid GetCurrentUserId()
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
}
