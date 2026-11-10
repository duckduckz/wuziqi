namespace CloudBoardArena.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/rooms/{roomId:guid}/messages")]
public sealed class RoomMessagesController : ControllerBase
{
    private readonly IMessagingService _messaging;
    private readonly RealtimeEventPublisher _events;

    public RoomMessagesController(
        IMessagingService messaging,
        RealtimeEventPublisher events)
    {
        _messaging = messaging;
        _events = events;
    }

    // GET /api/rooms/{roomId}/messages
    [HttpGet]
    [ProducesResponseType(
        typeof(IReadOnlyList<RoomMessageReadModel>),
        StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<
        ActionResult<IReadOnlyList<RoomMessageReadModel>>>
        GetMessages(
            Guid roomId,
            [FromQuery] MessageHistoryQuery query,
            CancellationToken ct)
    {
        var messages =
            await _messaging.GetRoomMessagesAsync(
                roomId,
                query.Before,
                query.Take,
                ct);

        return Ok(messages);
    }

    // POST /api/rooms/{roomId}/messages
    [HttpPost]
    [EnableRateLimiting(RateLimitPolicies.Chat)]
    [ProducesResponseType(
        typeof(RoomMessageReadModel),
        StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    [ProducesResponseType(StatusCodes.Status429TooManyRequests)]
    public async Task<ActionResult<RoomMessageReadModel>>
        SendMessage(
            Guid roomId,
            [FromBody] SendRoomMessageRequest request,
            CancellationToken ct)
    {
        // service validates membership and room status
        var message =
            await _messaging.SendRoomMessageAsync(
                roomId,
                request.Content,
                ct);

        // database commit completed; now publish
        await _events.TryPublishAsync(
            () => _events.RoomMessageAsync(message),
            "RoomMessageReceived");

        return StatusCode(
            StatusCodes.Status201Created,
            message);
    }
}