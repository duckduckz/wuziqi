namespace CloudBoardArena.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/ai-games")]
public sealed class AiGamesController : ControllerBase
{
    private readonly IAiGameService _aiGameService;

    public AiGamesController(
        IAiGameService aiGameService)
    {
        _aiGameService = aiGameService;
    }

    // POST /api/ai-games
    [HttpPost]
    [ProducesResponseType(
        typeof(AiMatchReadModel),
        StatusCodes.Status201Created)]
    public async Task<ActionResult<AiMatchReadModel>>
        Create(
            [FromBody] CreateAiGameRequest request,
            CancellationToken ct)
    {
        if (request.Difficulty is not int difficulty
            || !Enum.IsDefined(
                typeof(AiDifficulty),
                difficulty))
        {
            throw AppException.BadRequest(
                ErrorCodes.ValidationFailed,
                "Invalid AI difficulty.");
        }

        var result = await _aiGameService.CreateAsync(
            (AiDifficulty)difficulty,
            ct);

        return CreatedAtAction(
            nameof(GetById),
            new { id = result.Id },
            result);
    }

    // GET /api/ai-games
    [HttpGet]
    [ProducesResponseType(
        typeof(IReadOnlyList<AiMatchSummaryReadModel>),
        StatusCodes.Status200OK)]
    public async Task<ActionResult<
        IReadOnlyList<AiMatchSummaryReadModel>>>
        GetRecent(
            [FromQuery] int take = 20,
            CancellationToken ct = default)
    {
        var matches = await _aiGameService.GetRecentAsync(
            take,
            ct);

        return Ok(matches);
    }

    // GET /api/ai-games/{id}
    [HttpGet("{id:guid}")]
    [ProducesResponseType(
        typeof(AiMatchReadModel),
        StatusCodes.Status200OK)]
    public async Task<ActionResult<AiMatchReadModel>>
        GetById(
            Guid id,
            CancellationToken ct)
    {
        var result = await _aiGameService.GetAsync(
            id,
            ct);

        return Ok(result);
    }

    // POST /api/ai-games/{id}/moves
    [HttpPost("{id:guid}/moves")]
    [ProducesResponseType(
        typeof(AiMatchReadModel),
        StatusCodes.Status200OK)]
    public async Task<ActionResult<AiMatchReadModel>>
        PlaceMove(
            Guid id,
            [FromBody] PlaceAiMoveRequest request,
            CancellationToken ct)
    {
        if (request.Row is not int row
            || request.Column is not int column
            || request.ExpectedMoveNumber is not int expected)
        {
            throw AppException.BadRequest(
                ErrorCodes.ValidationFailed,
                "Row, column and expectedMoveNumber are required.");
        }

        var result = await _aiGameService.PlaceMoveAsync(
            id,
            row,
            column,
            expected,
            ct);

        return Ok(result);
    }

    // POST /api/ai-games/{id}/resign
    [HttpPost("{id:guid}/resign")]
    [ProducesResponseType(
        typeof(AiMatchReadModel),
        StatusCodes.Status200OK)]
    public async Task<ActionResult<AiMatchReadModel>>
        Resign(
            Guid id,
            CancellationToken ct)
    {
        var result = await _aiGameService.ResignAsync(
            id,
            ct);

        return Ok(result);
    }
}