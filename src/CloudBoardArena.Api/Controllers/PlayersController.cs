namespace CloudBoardArena.Api.Controllers;

[ApiController]
[Route("api/players")]
public sealed class PlayersController : ControllerBase
{
    private readonly IPlayerService _playerService;


    public PlayersController(
        IPlayerService playerService)
    {
        _playerService = playerService;
    }


    [Authorize]
    [HttpGet("me")]
    [ProducesResponseType(
        typeof(PlayerProfileResult),
        StatusCodes.Status200OK)]
    public async Task<ActionResult<PlayerProfileResult>>
        GetMe(CancellationToken cancellationToken)
    {
        var result =
            await _playerService.GetMyProfileAsync(
                cancellationToken);

        return Ok(result);
    }


    [Authorize]
    [HttpPatch("me")]
    [ProducesResponseType(
        typeof(PlayerProfileResult),
        StatusCodes.Status200OK)]
    public async Task<ActionResult<PlayerProfileResult>>
        UpdateMe(
            [FromBody] UpdatePlayerProfileRequest request,
            CancellationToken cancellationToken)
    {
        var command = new UpdatePlayerProfileCommand(
            request.DisplayName,
            request.Bio,
            request.AvatarUrl);


        var result =
            await _playerService.UpdateMyProfileAsync(
                command,
                cancellationToken);

        return Ok(result);
    }


    [Authorize]
    [HttpGet("search")]
    [ProducesResponseType(
        typeof(PagedResult<UserSearchReadModel>),
        StatusCodes.Status200OK)]
    public async Task<
        ActionResult<PagedResult<UserSearchReadModel>>>
        Search(
            [FromQuery] PlayerSearchQuery query,
            CancellationToken cancellationToken)
    {
        var result =
            await _playerService.SearchUsersAsync(
                query.Q,
                query.ToPageRequest(),
                cancellationToken);

        return Ok(result);
    }


    [AllowAnonymous]
    [HttpGet("{userId:guid}")]
    [ProducesResponseType(
        typeof(PlayerProfileResult),
        StatusCodes.Status200OK)]
    public async Task<ActionResult<PlayerProfileResult>>
        GetById(
            Guid userId,
            CancellationToken cancellationToken)
    {
        var result =
            await _playerService.GetProfileAsync(
                userId,
                cancellationToken);

        return Ok(result);
    }


    [AllowAnonymous]
    [HttpGet("{userId:guid}/stats")]
    [ProducesResponseType(
        typeof(PlayerStatisticsResult),
        StatusCodes.Status200OK)]
    public async Task<ActionResult<PlayerStatisticsResult>>
        GetStats(
            Guid userId,
            CancellationToken cancellationToken)
    {
        var result =
            await _playerService.GetStatsAsync(
                userId,
                cancellationToken);

        return Ok(result);
    }


    [AllowAnonymous]
    [HttpGet("{userId:guid}/history")]
    [ProducesResponseType(
        typeof(PagedResult<GameHistoryItemReadModel>),
        StatusCodes.Status200OK)]
    public async Task<
        ActionResult<PagedResult<GameHistoryItemReadModel>>>
        GetHistory(
            Guid userId,
            [FromQuery] PageQuery query,
            [FromQuery] DateTimeOffset? from,
            [FromQuery] DateTimeOffset? to,
            CancellationToken cancellationToken)
    {
        var result =
            await _playerService.GetGameHistoryAsync(
                userId,
                query.ToPageRequest(),
                cancellationToken,
                from,
                to);

        return Ok(result);
    }

    [Authorize]
    [HttpGet("online")]
    [ProducesResponseType(
        typeof(PagedResult<OnlinePlayerReadModel>),
        StatusCodes.Status200OK)]
    public async Task<
        ActionResult<PagedResult<OnlinePlayerReadModel>>>
        GetOnlinePlayers(
            [FromQuery] PageQuery query,
            [FromQuery] bool friendsOnly,
            CancellationToken cancellationToken)
    {
        var result =
            await _playerService.GetOnlinePlayersAsync(
                query.ToPageRequest(),
                friendsOnly,
                cancellationToken);

        return Ok(result);
    }

    [AllowAnonymous]
    [HttpGet("{userId:guid}/rating-history")]
    public async Task<ActionResult<
        IReadOnlyList<RatingHistoryPointReadModel>>>
        GetRatingHistory(
            Guid userId,
            [FromQuery] DateTimeOffset? from,
            [FromQuery] DateTimeOffset? to,
            [FromQuery] int take = 50,
            CancellationToken ct = default)
    {
        var history =
            await _playerService.GetRatingHistoryAsync(
                userId,
                from,
                to,
                take,
                ct);

        return Ok(history);
    }

    [AllowAnonymous]
    [HttpGet("{userId:guid}/achievements")]
    public async Task<ActionResult<
        IReadOnlyList<PlayerAchievement>>>
        GetAchievements(
            Guid userId,
            CancellationToken ct)
    {
        var achievements =
            await _playerService.GetAchievementsAsync(
                userId,
                ct);

        return Ok(achievements);
    }
}
