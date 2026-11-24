namespace CloudBoardArena.Api.Controllers;

[ApiController]
[Route("api/messages/lobby/guest")]
[Authorize(Roles = AppRoles.Guest)]
public sealed class GuestLobbyMessagesController
    : ControllerBase
{
    private readonly IMessagingService _messages;
    private readonly RealtimeEventPublisher _events;

    public GuestLobbyMessagesController(
        IMessagingService messages,
        RealtimeEventPublisher events)
    {
        _messages = messages;
        _events = events;
    }

    [HttpPost]
    [EnableRateLimiting(RateLimitPolicies.Chat)]
    public async Task<ActionResult<LobbyMessageReadModel>>
        Send(
            [FromBody] SendLobbyMessageRequest request,
            CancellationToken ct)
    {
        var result = await _messages
            .SendLobbyMessageAsync(
                request.Content,
                ct);

        await _events.TryPublishAsync(
            () => _events.LobbyMessageAsync(result),
            "LobbyMessageReceived");

        return StatusCode(
            StatusCodes.Status201Created,
            result);
    }
}