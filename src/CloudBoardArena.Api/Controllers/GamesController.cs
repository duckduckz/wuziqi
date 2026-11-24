namespace CloudBoardArena.Api.Controllers;

[ApiController]
[Authorize(Roles = "Player,Admin,Guest")]
[Route("api/games")]
public sealed class GamesController : ControllerBase
{
    private readonly IGameService _gameService;

    public GamesController(
        IGameService gameService)
    {
        _gameService = gameService;
    }

    // GET /api/games/{gameId}
    [HttpGet("{gameId:guid}")]
    [ProducesResponseType(
        typeof(GameDetailsReadModel),
        StatusCodes.Status200OK)]
    public async Task<ActionResult<GameDetailsReadModel>>
        GetGame(
            Guid gameId,
            CancellationToken cancellationToken)
    {
        var result =
            await _gameService.GetGameAsync(
                gameId,
                cancellationToken);

        return Ok(result);
    }

    // GET /api/games/{gameId}/moves
    [HttpGet("{gameId:guid}/moves")]
    [ProducesResponseType(
        typeof(IReadOnlyList<MoveReadModel>),
        StatusCodes.Status200OK)]
    public async Task<
        ActionResult<IReadOnlyList<MoveReadModel>>>
        GetMoves(
            Guid gameId,
            CancellationToken cancellationToken)
    {
        var result =
            await _gameService.GetMovesAsync(
                gameId,
                cancellationToken);

        return Ok(result);
    }

    // POST /api/games/{gameId}/moves
    [HttpPost("{gameId:guid}/moves")]
    [ProducesResponseType(
        typeof(PlaceMoveResult),
        StatusCodes.Status201Created)]
    public async Task<ActionResult<PlaceMoveResult>>
        PlaceMove(
            Guid gameId,
            [FromBody] PlaceMoveRequest request,
            CancellationToken cancellationToken)
    {
        // defensive validation if this action is ever invoked without the normal validation filter.
        var row = request.Row
            ?? throw AppException.BadRequest(
                ErrorCodes.InvalidBoardPosition,
                "Row is required.");

        var column = request.Column
            ?? throw AppException.BadRequest(
                ErrorCodes.InvalidBoardPosition,
                "Column is required.");

        var command = new PlaceMoveCommand(
            row,
            column);

        var result =
            await _gameService.PlaceMoveAsync(
                gameId,
                command,
                cancellationToken);

        return StatusCode(
            StatusCodes.Status201Created,
            result);
    }

    // POST /api/games/{gameId}/resign
    [HttpPost("{gameId:guid}/resign")]
    [ProducesResponseType(
        typeof(GameDetailsReadModel),
        StatusCodes.Status200OK)]
    public async Task<ActionResult<GameDetailsReadModel>>
        Resign(
            Guid gameId,
            CancellationToken cancellationToken)
    {
        var result =
            await _gameService.ResignAsync(
                gameId,
                cancellationToken);

        return Ok(result);
    }

    [HttpPost("{gameId:guid}/draw-offer")]
    public async Task<ActionResult<GameDetailsReadModel>>
        OfferDraw(
            Guid gameId,
            CancellationToken ct)
    {
        return Ok(
            await _gameService.OfferDrawAsync(gameId, ct));
    }

    [HttpPost("{gameId:guid}/draw-offer/accept")]
    public async Task<ActionResult<GameDetailsReadModel>>
        AcceptDraw(
            Guid gameId,
            CancellationToken ct)
    {
        return Ok(
            await _gameService.AcceptDrawAsync(gameId, ct));
    }

    [HttpPost("{gameId:guid}/draw-offer/decline")]
    public async Task<ActionResult<GameDetailsReadModel>>
        DeclineDraw(
            Guid gameId,
            CancellationToken ct)
    {
        return Ok(
            await _gameService.DeclineDrawAsync(gameId, ct));
    }

    [HttpPost("{gameId:guid}/draw-offer/cancel")]
    public async Task<ActionResult<GameDetailsReadModel>>
        CancelDraw(
            Guid gameId,
            CancellationToken ct)
    {
        return Ok(
            await _gameService.CancelDrawAsync(gameId, ct));
    }
}
