namespace CloudBoardArena.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/invites")]
public sealed class GameInvitesController : ControllerBase
{
    private readonly IInvitationService _service;

    public GameInvitesController(
        IInvitationService service)
    {
        _service = service;
    }

    [HttpPost]
    public async Task<ActionResult<GameInviteResult>>
        Send(
            [FromBody] SendGameInviteRequest request,
            CancellationToken ct)
    {
        var result = await _service.SendAsync(
            request.InviteeUserId,
            request.RoomId,
            ct);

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
        return Ok(await _service.AcceptAsync(
            inviteId, ct));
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
