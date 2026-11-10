namespace CloudBoardArena.Api.Controllers;

[ApiController]
[Route("api/leaderboard")]
public sealed class LeaderboardController : ControllerBase
{
    private readonly IPlayerService _playerService;


    public LeaderboardController(
        IPlayerService playerService)
    {
        _playerService = playerService;
    }


    [AllowAnonymous]
    [HttpGet]
    [ProducesResponseType(
        typeof(PagedResult<LeaderboardPlayerResult>),
        StatusCodes.Status200OK)]
    public async Task<
        ActionResult<PagedResult<LeaderboardPlayerResult>>>
        GetLeaderboard(
            [FromQuery] PageQuery query,
            CancellationToken cancellationToken)
    {
        var result =
            await _playerService.GetLeaderboardAsync(
                query.ToPageRequest(),
                cancellationToken);

        return Ok(result);
    }

    [AllowAnonymous]
    [HttpGet("period")]
    public async Task<ActionResult<
        PagedResult<PeriodLeaderboardPlayerResult>>>
        GetPeriodLeaderboard(
            [FromQuery] string period,
            [FromQuery] PageQuery query,
            CancellationToken ct)
    {
        var result =
            await _playerService.GetPeriodLeaderboardAsync(
                period,
                query.ToPageRequest(),
                ct);

        return Ok(result);
    }
}
