namespace CloudBoardArena.Application.Games.Services;

public sealed class AiGameService : IAiGameService
{
    // Used only for WinnerDetector.
    // No bot user is created in AspNetUsers.
    private static readonly Guid BotId =
        Guid.Parse("ffffffff-ffff-ffff-ffff-ffffffffffff");

    private readonly IAiMatchRepository _repository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly ICurrentUser _currentUser;
    private readonly TimeProvider _clock;

    public AiGameService(
        IAiMatchRepository repository,
        IUnitOfWork unitOfWork,
        ICurrentUser currentUser,
        TimeProvider clock)
    {
        _repository = repository;
        _unitOfWork = unitOfWork;
        _currentUser = currentUser;
        _clock = clock;
    }

    // --------------------------------------------------
    // 1. CREATE AI MATCH
    // --------------------------------------------------

    public async Task<AiMatchReadModel> CreateAsync(
        AiDifficulty difficulty,
        CancellationToken ct = default)
    {
        var userId = GetUserId();

        if (!Enum.IsDefined(difficulty))
        {
            throw AppException.BadRequest(
                ErrorCodes.ValidationFailed,
                "Invalid AI difficulty.");
        }

        var match = new AiMatch(
            Guid.NewGuid(),
            userId,
            difficulty,
            _clock.GetUtcNow());

        await _repository.AddMatchAsync(match, ct);
        await _unitOfWork.SaveChangesAsync(ct);

        return Map(match, Array.Empty<AiMove>());
    }

    // --------------------------------------------------
    // 2. GET EXISTING AI MATCH
    // --------------------------------------------------

    public async Task<AiMatchReadModel> GetAsync(
        Guid aiMatchId,
        CancellationToken ct = default)
    {
        var userId = GetUserId();

        var match = await _repository.GetAsync(
            aiMatchId, ct);

        if (match is null)
        {
            throw AppException.NotFound(
                ErrorCodes.GameNotFound,
                "AI match was not found.");
        }

        if (match.UserId != userId)
        {
            throw AppException.Forbidden(
                ErrorCodes.Forbidden,
                "You cannot access this AI match.");
        }

        var moves = await _repository.GetMovesAsync(
            aiMatchId, ct);

        return Map(match, moves);
    }

    // --------------------------------------------------
    // 3. PLACE A HUMAN MOVE AND GENERATE AN AI MOVE
    // --------------------------------------------------

    public async Task<AiMatchReadModel> PlaceMoveAsync(
        Guid aiMatchId,
        int row,
        int column,
        int expectedMoveNumber,
        CancellationToken cancellationToken = default)
    {
        var userId = GetUserId();

        if (row < 0 || row >= Game.BoardSize
            || column < 0 || column >= Game.BoardSize)
        {
            throw AppException.BadRequest(
                ErrorCodes.InvalidBoardPosition,
                "Move must be inside the 15x15 board.");
        }

        if (expectedMoveNumber < 0
            || expectedMoveNumber > Game.BoardCellCount)
        {
            throw AppException.BadRequest(
                ErrorCodes.ValidationFailed,
                "Expected move number is invalid.");
        }

        return await _unitOfWork.ExecuteInTransactionAsync(
            async ct =>
            {
                // SELECT ... FOR UPDATE
                // Serializes concurrent requests on this match.
                var match =
                    await _repository.GetForUpdateAsync(
                        aiMatchId, ct);

                if (match is null)
                {
                    throw AppException.NotFound(
                        ErrorCodes.GameNotFound,
                        "AI match was not found.");
                }

                if (match.UserId != userId)
                {
                    throw AppException.Forbidden(
                        ErrorCodes.Forbidden,
                        "You cannot play this AI match.");
                }

                if (match.Status != GameStatus.Active)
                {
                    throw AppException.Conflict(
                        ErrorCodes.GameAlreadyFinished,
                        "AI match is already finished.");
                }

                if (match.LastMoveNumber != expectedMoveNumber)
                {
                    throw AppException.Conflict(
                        ErrorCodes.MoveConflict,
                        "Game state changed. Refresh before moving.");
                }

                // Human is always black and plays first.
                // At the beginning of every active human
                // turn, the move count must be even.
                if (match.LastMoveNumber % 2 != 0)
                {
                    throw new InvalidOperationException(
                        "AI match is not at a human turn.");
                }

                var existingMoves =
                    await _repository.GetMovesAsync(
                        aiMatchId, ct);

                if (existingMoves.Count != match.LastMoveNumber)
                {
                    throw new InvalidOperationException(
                        "AI move history is inconsistent.");
                }

                var board = BuildBoard(existingMoves);

                if (board[row, column] != 0)
                {
                    throw AppException.Conflict(
                        ErrorCodes.CellOccupied,
                        "This board cell is already occupied.");
                }

                var now = _clock.GetUtcNow();

                // ------------- HUMAN MOVE -------------

                var humanMove = new AiMove(
                    Guid.NewGuid(),
                    aiMatchId,
                    isBot: false,
                    match.RegisterMove(),
                    row,
                    column,
                    now);

                await _repository.AddMoveAsync(
                    humanMove, ct);

                var allMoves = existingMoves.ToList();
                allMoves.Add(humanMove);

                board[row, column] = 1;

                // Reuse the existing Gomoku winner detector.
                var humanWon = HasFive(
                    aiMatchId,
                    userId,
                    allMoves,
                    row,
                    column,
                    isBot: false);

                if (humanWon)
                {
                    match.Finish(
                        AiMatchResult.PlayerWon,
                        now);
                }
                else if (match.LastMoveNumber
                         == Game.BoardCellCount)
                {
                    match.Finish(
                        AiMatchResult.Draw,
                        now);
                }
                else
                {
                    // -------------- AI MOVE ------------

                    var (botRow, botColumn) =
                        AiMoveSelector.ChooseMove(
                            board,
                            match.Difficulty);

                    if (board[botRow, botColumn] != 0)
                    {
                        throw new InvalidOperationException(
                            "AI selected an occupied cell.");
                    }

                    var botMove = new AiMove(
                        Guid.NewGuid(),
                        aiMatchId,
                        isBot: true,
                        match.RegisterMove(),
                        botRow,
                        botColumn,
                        _clock.GetUtcNow());

                    await _repository.AddMoveAsync(
                        botMove, ct);

                    allMoves.Add(botMove);
                    board[botRow, botColumn] = 2;

                    var botWon = HasFive(
                        aiMatchId,
                        userId,
                        allMoves,
                        botRow,
                        botColumn,
                        isBot: true);

                    if (botWon)
                    {
                        match.Finish(
                            AiMatchResult.BotWon,
                            _clock.GetUtcNow());
                    }
                    else if (match.LastMoveNumber
                             == Game.BoardCellCount)
                    {
                        match.Finish(
                            AiMatchResult.Draw,
                            _clock.GetUtcNow());
                    }
                }

                // Save the human move, bot move and
                // match state in one PostgreSQL transaction.
                await _unitOfWork.SaveChangesAsync(ct);

                return Map(match, allMoves);
            },
            cancellationToken);
    }

    // --------------------------------------------------
    // 4. RESIGN AI MATCH
    // --------------------------------------------------

    public async Task<AiMatchReadModel> ResignAsync(
        Guid aiMatchId,
        CancellationToken ct = default)
    {
        var userId = GetUserId();

        await _unitOfWork.ExecuteInTransactionAsync(
            async transactionCt =>
            {
                var match =
                    await _repository.GetForUpdateAsync(
                        aiMatchId,
                        transactionCt);

                if (match is null)
                {
                    throw AppException.NotFound(
                        ErrorCodes.GameNotFound,
                        "AI match was not found.");
                }

                if (match.UserId != userId)
                {
                    throw AppException.Forbidden(
                        ErrorCodes.Forbidden,
                        "You cannot resign another player's match.");
                }

                if (match.Status != GameStatus.Active)
                {
                    throw AppException.Conflict(
                        ErrorCodes.GameAlreadyFinished,
                        "AI match is already finished.");
                }

                match.Finish(
                    AiMatchResult.PlayerResigned,
                    _clock.GetUtcNow());

                await _unitOfWork.SaveChangesAsync(
                    transactionCt);
            },
            ct);

        return await GetAsync(aiMatchId, ct);
    }

    // --------------------------------------------------
    // 5. GET RECENT AI MATCHES
    // --------------------------------------------------

    public Task<IReadOnlyList<AiMatchSummaryReadModel>>
        GetRecentAsync(
            int take,
            CancellationToken ct = default)
    {
        var userId = GetUserId();

        if (take < 1 || take > 100)
        {
            throw AppException.BadRequest(
                ErrorCodes.InvalidPagination,
                "Take must be between 1 and 100.");
        }

        return _repository.GetRecentAsync(
            userId, take, ct);
    }

    // --------------------------------------------------
    // 6. BUILD THE BOARD FROM SAVED MOVES
    // --------------------------------------------------

    private static int[,] BuildBoard(
        IReadOnlyList<AiMove> moves)
    {
        var board = new int[Game.BoardSize, Game.BoardSize];

        var expectedNumber = 1;

        foreach (var move in moves)
        {
            if (move.MoveNumber != expectedNumber)
            {
                throw new InvalidOperationException(
                    "AI move sequence is inconsistent.");
            }

            // Odd moves belong to the human.
            // Even moves belong to the bot.
            var shouldBeBot = expectedNumber % 2 == 0;

            if (move.IsBot != shouldBeBot)
            {
                throw new InvalidOperationException(
                    "AI move ownership is inconsistent.");
            }

            if (board[move.Row, move.Column] != 0)
            {
                throw new InvalidOperationException(
                    "AI move history contains a duplicate cell.");
            }

            board[move.Row, move.Column] =
                move.IsBot ? 2 : 1;

            expectedNumber++;
        }

        return board;
    }

    // --------------------------------------------------
    // 7. CHECK FOR FIVE IN A ROW
    // --------------------------------------------------

    private static bool HasFive(
        Guid aiMatchId,
        Guid humanUserId,
        IReadOnlyList<AiMove> moves,
        int row,
        int column,
        bool isBot)
    {
        // Convert AI moves into the existing domain's
        // Move objects for winner detection.
        // These objects are never saved to the Moves table.
        var gameMoves = moves.Select(move =>
            new Move(
                move.Id,
                aiMatchId,
                move.IsBot ? BotId : humanUserId,
                move.MoveNumber,
                move.Row,
                move.Column,
                move.CreatedAt))
            .ToArray();

        return WinnerDetector.HasFiveInRow(
            gameMoves,
            isBot ? BotId : humanUserId,
            row,
            column);
    }

    // --------------------------------------------------
    // 8. MAP ENTITY TO API READ MODEL
    // --------------------------------------------------

    private static AiMatchReadModel Map(
        AiMatch match,
        IReadOnlyList<AiMove> moves)
    {
        var moveResults = moves
            .OrderBy(x => x.MoveNumber)
            .Select(x => new AiMoveReadModel(
                x.Id,
                x.MoveNumber,
                x.IsBot,
                x.Row,
                x.Column,
                x.CreatedAt))
            .ToArray();

        return new AiMatchReadModel(
            match.Id,
            match.UserId,
            match.Difficulty,
            match.Status,
            match.Result,
            match.LastMoveNumber,
            match.StartedAt,
            match.FinishedAt,
            moveResults);
    }

    // --------------------------------------------------
    // 9. AUTHENTICATED USER
    // --------------------------------------------------

    private Guid GetUserId()
    {
        if (!_currentUser.IsAuthenticated
            || _currentUser.UserId == Guid.Empty)
        {
            throw AppException.Unauthorized(
                ErrorCodes.Unauthorized,
                "Authentication is required.");
        }

        return _currentUser.UserId;
    }
}