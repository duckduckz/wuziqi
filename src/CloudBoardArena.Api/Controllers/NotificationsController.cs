namespace CloudBoardArena.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/notifications")]
public sealed class NotificationsController : ControllerBase
{
    private readonly INotificationService _service;

    public NotificationsController(
        INotificationService service)
    {
        _service = service;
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

        return NoContent();
    }

    [HttpPost("read-all")]
    public async Task<IActionResult> MarkAllRead(
        CancellationToken ct)
    {
        var count = await _service.MarkAllReadAsync(ct);

        return Ok(new { markedRead = count });
    }
}
