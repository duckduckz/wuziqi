namespace CloudBoardArena.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/notifications")]
public sealed class NotificationsController : ControllerBase
{
    private readonly INotificationService _service;
    private readonly RealtimeEventPublisher _events;
    private readonly ICurrentUser _currentUser;

    public NotificationsController(
        INotificationService service,
        RealtimeEventPublisher events,
        ICurrentUser currentUser)
    {
        _service = service;
        _events = events;
        _currentUser = currentUser;
    }

    [HttpGet]
    public async Task<
        ActionResult<PagedResult<NotificationReadModel>>>
        GetNotifications(
            [FromQuery] PageQuery query,
            [FromQuery] bool unreadOnly,
            CancellationToken ct)
    {
        return Ok(await _service.GetAsync(
            unreadOnly,
            query.ToPageRequest(),
            ct));
    }

    [HttpGet("unread-count")]
    public async Task<IActionResult> GetUnreadCount(
        CancellationToken ct)
    {
        var count = await _service.GetUnreadCountAsync(ct);

        return Ok(new { unreadCount = count });
    }

    [HttpPost("{notificationId:guid}/read")]
    public async Task<IActionResult> MarkRead(
        Guid notificationId,
        CancellationToken ct)
    {
        await _service.MarkReadAsync(notificationId, ct);

        await _events.TryPublishAsync(
            () => _events.UnreadCountsChangedAsync(
                _currentUser.UserId),
            "UnreadCountsChanged");

        return NoContent();
    }


    [HttpPost("read-all")]
    public async Task<IActionResult> MarkAllRead(
        CancellationToken ct)
    {
        var count = await _service.MarkAllReadAsync(ct);

        await _events.TryPublishAsync(
            () => _events.UnreadCountsChangedAsync(
                _currentUser.UserId),
            "UnreadCountsChanged");

        return Ok(new
        {
            markedRead = count
        });
    }

}
