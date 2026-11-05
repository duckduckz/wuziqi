namespace CloudBoardArena.Application.Games.Services;

public sealed class GameService : IGameService
{
    private readonly IGameRepository _gameRepository;
    private readonly IRoomRepository _roomRepository;
    private readonly IGameSettlementService _settlementService;
    private readonly ICurrentUser _currentUser;
    private readonly IUnitOfWork _unitOfWork;
    private readonly TimeProvider _timeProvider;

    public GameService(
        IGameRepository gameRepository,
        IRoomRepository roomRepository,
        IGameSettlementService settlementService,
        ICurrentUser currentUser,
        IUnitOfWork unitOfWork,
        TimeProvider timeProvider)
    {
        _gameRepository = gameRepository;
        _roomRepository = roomRepository;
        _settlementService = settlementService;
        _currentUser = currentUser;
        _unitOfWork = unitOfWork;
        _timeProvider = timeProvider;
    }

    // 1. GET GAME SNAPSHOT
    public async Task<GameDetailsReadModel> GetGameAsync(
        Guid gameId,
        CancellationToken cancellationToken = default)
    {
        var currentUserId = GetCurrentUserId();

        var game =
            await _gameRepository.GetWithMovesAsync(
                gameId,
                cancellationToken);

        if (game is null)
        {
            throw AppException.NotFound(
                ErrorCodes.GameNotFound,
                "Game was not found.");
        }

        var room =
            await _roomRepository.GetByIdAsync(
                game.RoomId,
                cancellationToken);

        if (room is null)
        {
            throw new InvalidOperationException(
                "Game references a missing room.");
        }

        var isGamePlayer =
            game.BlackPlayerId == currentUserId
            || game.WhitePlayerId == currentUserId;

        // current cersion 1, public rooms that allow spectators expose their game snapshots to logged in users. private rooms require game participation.
        var canObservePublicGame =
            room.Visibility == RoomVisibility.Public
            && room.AllowSpectators;

        if (!isGamePlayer && !canObservePublicGame)
        {
            throw AppException.Forbidden(
                ErrorCodes.NotAllowedToSpectate,
                "You are not permitted to view this game.");
        }

        return game;
    }

    // 2. GET ORDERED MOVES
    public async Task<IReadOnlyList<MoveReadModel>>
        GetMovesAsync(
            Guid gameId,
            CancellationToken cancellationToken = default)
    {
        // Reuse the snapshot's authorization check.
        var game = await GetGameAsync(
            gameId,
            cancellationToken);

        return game.Moves;
    }

    // 3. PLACE STONE
    public async Task<PlaceMoveResult> PlaceMoveAsync(
        Guid gameId,
        PlaceMoveCommand command,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(command);

        var currentUserId = GetCurrentUserId();

        // API validation is not only defense. latere SignalR handler could call this Application service directly.
        ValidateCoordinates(
            command.Row,
            command.Column);

        return await _unitOfWork.ExecuteInTransactionAsync(
            async ct =>
            {
                // obtain the room ID without tracking the Game.
                var roomId =
                    await _gameRepository.GetRoomIdAsync(
                        gameId,
                        ct);

                if (!roomId.HasValue)
                {
                    throw AppException.NotFound(
                        ErrorCodes.GameNotFound,
                        "Game was not found.");
                }

                // all game mutations and Room leave/forfeit operations use this same room lock.
                await _roomRepository.LockRoomAsync(
                    roomId.Value,
                    ct);

                // load fresh tracked entities AFTER locking.
                var game =
                    await _gameRepository.GetForMoveAsync(
                        gameId,
                        ct);

                if (game is null)
                {
                    throw AppException.NotFound(
                        ErrorCodes.GameNotFound,
                        "Game was not found.");
                }

                var room =
                    await _roomRepository.GetByIdAsync(
                        roomId.Value,
                        ct);

                if (room is null)
                {
                    throw new InvalidOperationException(
                        "Game references a missing room.");
                }

                // game must still be active.
                if (game.Status != GameStatus.Active)
                {
                    throw AppException.Conflict(
                        ErrorCodes.GameAlreadyFinished,
                        "This game has already finished.");
                }

                if (room.Status != RoomStatus.Playing)
                {
                    throw AppException.Conflict(
                        ErrorCodes.GameRoomNotPlaying,
                        "The room is not currently playing.");
                }

                // only the black and white players may move.
                if (!game.IsPlayer(currentUserId))
                {
                    throw AppException.Forbidden(
                        ErrorCodes.NotGamePlayer,
                        "You are not a player in this game.");
                }

                // current turn belongs to exactly one player.
                if (!game.IsCurrentTurn(currentUserId))
                {
                    throw AppException.Conflict(
                        ErrorCodes.NotYourTurn,
                        "It is not your turn.");
                }

                // read the existing board history.
                var existingMoves =
                    await _gameRepository.GetMovesAsync(
                        gameId,
                        ct);

                // detect inconsistent stored state instead silently producing bad move numbers.
                if (existingMoves.Count != game.LastMoveNumber)
                {
                    throw new InvalidOperationException(
                        "Game move history is inconsistent.");
                }

                // cell may contain only one stone.
                if (existingMoves.Any(move =>
                    move.Row == command.Row
                    && move.Column == command.Column))
                {
                    throw AppException.Conflict(
                        ErrorCodes.CellOccupied,
                        "This board cell is already occupied.");
                }

                // domain increments LastMoveNumber and validates the current turn.
                var moveNumber =
                    game.RegisterMove(currentUserId);

                var now = _timeProvider.GetUtcNow();

                var move = new Move(
                    Guid.NewGuid(),
                    gameId,
                    currentUserId,
                    moveNumber,
                    command.Row,
                    command.Column,
                    now);

                await _gameRepository.AddMoveAsync(
                    move,
                    ct);

                // include the newly placed stone in winner detection.
                var movesAfterPlacement =
                    existingMoves.Append(move).ToArray();

                var hasWon = WinnerDetector.HasFiveInRow(
                    movesAfterPlacement,
                    currentUserId,
                    command.Row,
                    command.Column);

                if (hasWon)
                {
                    var result =
                        currentUserId == game.BlackPlayerId
                            ? GameResult.BlackWin
                            : GameResult.WhiteWin;

                    game.Finish(
                        result,
                        currentUserId,
                        now);

                    room.MarkFinished(now);

                    await _settlementService.ApplyAsync(
                        game,
                        now,
                        ct);
                }
                else if (game.IsBoardFull())
                {
                    // no winner and all 225 cells occupied.
                    game.Finish(
                        GameResult.Draw,
                        null,
                        now);

                    room.MarkFinished(now);

                    await _settlementService.ApplyAsync(
                        game,
                        now,
                        ct);
                }
                else
                {
                    // normal move: switch black ↔ white.
                    game.AdvanceTurn();
                }

                // move, game, room, stats and Elo are saved atomically.
                await _unitOfWork.SaveChangesAsync(ct);

                return new PlaceMoveResult(
                    game.Id,
                    new MoveReadModel(
                        move.Id,
                        move.PlayerUserId,
                        move.MoveNumber,
                        move.Row,
                        move.Column,
                        move.CreatedAt),
                    game.Status,
                    game.CurrentTurnUserId,
                    game.Result,
                    game.WinnerUserId,
                    game.LastMoveNumber);
            },
            cancellationToken);
    }

    // 4. RESIGN
    public async Task<GameDetailsReadModel> ResignAsync(
        Guid gameId,
        CancellationToken cancellationToken = default)
    {
        var currentUserId = GetCurrentUserId();

        await _unitOfWork.ExecuteInTransactionAsync(
            async ct =>
            {
                var roomId =
                    await _gameRepository.GetRoomIdAsync(
                        gameId,
                        ct);

                if (!roomId.HasValue)
                {
                    throw AppException.NotFound(
                        ErrorCodes.GameNotFound,
                        "Game was not found.");
                }

                await _roomRepository.LockRoomAsync(
                    roomId.Value,
                    ct);

                var game =
                    await _gameRepository.GetForMoveAsync(
                        gameId,
                        ct);

                if (game is null)
                {
                    throw AppException.NotFound(
                        ErrorCodes.GameNotFound,
                        "Game was not found.");
                }

                var room =
                    await _roomRepository.GetByIdAsync(
                        roomId.Value,
                        ct);

                if (room is null)
                {
                    throw new InvalidOperationException(
                        "Game references a missing room.");
                }

                if (game.Status != GameStatus.Active)
                {
                    throw AppException.Conflict(
                        ErrorCodes.GameAlreadyFinished,
                        "This game has already finished.");
                }

                if (!game.IsPlayer(currentUserId))
                {
                    throw AppException.Forbidden(
                        ErrorCodes.NotGamePlayer,
                        "Only a game player can resign.");
                }

                if (room.Status != RoomStatus.Playing)
                {
                    throw AppException.Conflict(
                        ErrorCodes.GameRoomNotPlaying,
                        "The room is not currently playing.");
                }

                var now = _timeProvider.GetUtcNow();

                // resignation awards victory to the opponent.
                game.Resign(
                    currentUserId,
                    now);

                room.MarkFinished(now);

                await _settlementService.ApplyAsync(
                    game,
                    now,
                    ct);

                await _unitOfWork.SaveChangesAsync(ct);
            },
            cancellationToken);

        // return the final snapshot after commit.
        return await GetGameAsync(
            gameId,
            cancellationToken);
    }

    // 5. AUTHENTICATION HELPER
    private Guid GetCurrentUserId()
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

    // 6. BOARD COORDINATE VALIDATION
    private static void ValidateCoordinates(
        int row,
        int column)
    {
        if (row < 0 || row >= Game.BoardSize
            || column < 0 || column >= Game.BoardSize)
        {
            throw AppException.BadRequest(
                ErrorCodes.InvalidBoardPosition,
                $"Row and column must be between 0 "
                + $"and {Game.BoardSize - 1}.");
        }
    }
}
