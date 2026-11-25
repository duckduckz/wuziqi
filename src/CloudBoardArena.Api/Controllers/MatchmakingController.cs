namespace CloudBoardArena.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/matchmaking")]
public sealed class MatchmakingController : ControllerBase
{
    private readonly IMatchmakingService _matchmaking;
    private readonly IRoomService _rooms;
    private readonly RealtimeEventPublisher _events;

    public MatchmakingController(
        IMatchmakingService matchmaking,
        IRoomService rooms,
        RealtimeEventPublisher events)
    {
        _matchmaking = matchmaking;
        _rooms = rooms;
        _events = events;
    }

    [HttpPost("search")]
    public async Task<ActionResult<MatchmakingSnapshot>>
        StartSearch(CancellationToken ct)
    {
        var result = await _matchmaking
            .StartSearchAsync(ct);

        if (result.MatchCreated
            && result.RoomId is Guid roomId)
        {
            var room = await _rooms.GetRoomAsync(
                roomId, ct);

            // Broadcast after the database transaction commits.
            await _events.TryPublishAsync(
                () => _events.RoomStartedAsync(room),
                "QuickMatchStarted");
        }

        return Ok(result);
    }

    [HttpGet("status")]
    public async Task<ActionResult<MatchmakingSnapshot>>
        GetStatus(CancellationToken ct)
    {
        return Ok(await _matchmaking.GetStatusAsync(ct));
    }

    [HttpDelete("search")]
    public async Task<ActionResult<MatchmakingSnapshot>>
        CancelSearch(CancellationToken ct)
    {
        return Ok(await _matchmaking.CancelSearchAsync(ct));
    }
}
