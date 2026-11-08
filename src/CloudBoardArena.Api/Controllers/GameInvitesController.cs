namespace CloudBoardArena.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/invites")]
public sealed class GameInvitesController : ControllerBase
{
    private readonly IInvitationService _service;
    private readonly RealtimeEventPublisher _events;

    public GameInvitesController(
        IInvitationService service,
        RealtimeEventPublisher events)
    {
        _service = service;
        _events = events;
    }

    [HttpPost]
    [EnableRateLimiting(RateLimitPolicies.Invites)]
    public async Task<ActionResult<GameInviteResult>>
        Send(
            [FromBody] SendGameInviteRequest request,
            CancellationToken ct)
    {
        var result = await _service.SendAsync(
            request.InviteeUserId,
            request.RoomId,
            ct);

        await _events.TryPublishAsync(
            () => _events.InviteSentAsync(result),
            "GameInviteReceived");

        return StatusCode(201, result);
    }

    [HttpGet("received")]
    public async Task<
        ActionResult<IReadOnlyList<GameInviteReadModel>>>
        Received(CancellationToken ct)
    {
        return Ok(await _service.GetReceivedAsync(ct));
    }

    [HttpPost("{inviteId:guid}/accept")]
    public async Task<ActionResult<AcceptedInviteResult>>
        Accept(
            Guid inviteId,
            CancellationToken ct)
    {
        var result = await _service.AcceptAsync(
            inviteId, ct);

        await _events.TryPublishAsync(
            () => _events.InviteAcceptedAsync(result),
            "GameInviteAccepted");

        return Ok(result);
    }


    [HttpGet("sent")]
    [ProducesResponseType(
        typeof(PagedResult<SentGameInviteReadModel>),
        StatusCodes.Status200OK)]
    public async Task<
        ActionResult<PagedResult<SentGameInviteReadModel>>>
        Sent(
            [FromQuery] PageQuery query,
            CancellationToken ct)
    {
        var result = await _service.GetSentAsync(
            query.ToPageRequest(),
            ct);

        return Ok(result);
    }


    [HttpPost("{inviteId:guid}/decline")]
    public async Task<ActionResult<GameInviteResult>>
        Decline(
            Guid inviteId,
            CancellationToken ct)
    {
        return Ok(await _service.DeclineAsync(
            inviteId, ct));
    }

    [HttpPost("{inviteId:guid}/cancel")]
    public async Task<ActionResult<GameInviteResult>>
        Cancel(
            Guid inviteId,
            CancellationToken ct)
    {
        return Ok(await _service.CancelAsync(
            inviteId, ct));
    }
}
