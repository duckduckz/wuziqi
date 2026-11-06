
namespace CloudBoardArena.Application.Games.Services;

public sealed class GameService : IGameService
{
    private readonly IGameRepository _gameRepository;
    private readonly IRoomRepository _roomRepository;
    private readonly IGameSettlementService _settlementService;
    private readonly ICurrentUser _currentUser;
    private readonly IUnitOfWork _unitOfWork;
    private readonly TimeProvider _timeProvider;
    private readonly IRealtimeNotifier _notifier;
    private readonly ISpectatorCountReader _spectatorCounts;

    public GameService(
        IGameRepository gameRepository,
        IRoomRepository roomRepository,
        IGameSettlementService settlementService,
        ICurrentUser currentUser,
        IUnitOfWork unitOfWork,
        TimeProvider timeProvider,
        IRealtimeNotifier notifier,
        ISpectatorCountReader spectatorCounts)
    {
        _gameRepository = gameRepository;
        _roomRepository = roomRepository;
        _settlementService = settlementService;
        _currentUser = currentUser;
        _unitOfWork = unitOfWork;
        _timeProvider = timeProvider;
        _notifier = notifier;
        _spectatorCounts = spectatorCounts;
    }

    // 1. GET GAME SNAPSHOT
    public async Task<GameDetailsReadModel> GetGameAsync(
        Guid gameId,
        CancellationToken cancellationToken = default)
    {
        var currentUserId = GetCurrentUserId();

        var game = await _gameRepository.GetWithMovesAsync(
            gameId,
            cancellationToken);

        if (game is null)
        {
            throw AppException.NotFound(
                ErrorCodes.GameNotFound,
                "Game was not found.");
        }

        var room = await _roomRepository.GetByIdAsync(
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

        // V1: authenticated users may observe public games if the room allows spectators. but for private games needs player participation.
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
    public async Task<IReadOnlyList<MoveReadModel>> GetMovesAsync(
        Guid gameId,
        CancellationToken cancellationToken = default)
    {
        // Reuse the game snapshot authorization check.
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

        ValidateCoordinates(
            command.Row,
            command.Column);

        // transaction returns the committed move result
        var committed = await _unitOfWork.ExecuteInTransactionAsync(
            async ct =>
            {
                // here find the room without tracking the game.
                var roomId = await _gameRepository.GetRoomIdAsync(
                    gameId,
                    ct);

                if (!roomId.HasValue)
                {
                    throw AppException.NotFound(
                        ErrorCodes.GameNotFound,
                        "Game was not found.");
                }

                // then serialize game and room mutations.
                await _roomRepository.LockRoomAsync(
                    roomId.Value,
                    ct);

                //  load fresh tracked entities after locking.
                var game = await _gameRepository.GetForMoveAsync(
                    gameId,
                    ct);

                if (game is null)
                {
                    throw AppException.NotFound(
                        ErrorCodes.GameNotFound,
                        "Game was not found.");
                }

                var room = await _roomRepository.GetByIdAsync(
                    roomId.Value,
                    ct);

                if (room is null)
                {
                    throw new InvalidOperationException(
                        "Game references a missing room.");
                }

                // here validate game status.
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

                // only the two players can place stones.
                if (!game.IsPlayer(currentUserId))
                {
                    throw AppException.Forbidden(
                        ErrorCodes.NotGamePlayer,
                        "You are not a player in this game.");
                }

                // alternating turns.
                if (!game.IsCurrentTurn(currentUserId))
                {
                    throw AppException.Conflict(
                        ErrorCodes.NotYourTurn,
                        "It is not your turn.");
                }

                // load existing board history.
                var existingMoves = await _gameRepository.GetMovesAsync(
                    gameId,
                    ct);

                if (existingMoves.Count != game.LastMoveNumber)
                {
                    throw new InvalidOperationException(
                        "Game move history is inconsistent.");
                }

                // here make sure chosen cell is empty.
                if (existingMoves.Any(move =>
                    move.Row == command.Row
                    && move.Column == command.Column))
                {
                    throw AppException.Conflict(
                        ErrorCodes.CellOccupied,
                        "This board cell is already occupied.");
                }

                // register move in the domain entity.
                var moveNumber = game.RegisterMove(
                    currentUserId);

                var now = _timeProvider.GetUtcNow();

                GameSettlementResult settlement = null;

                // 10. create the move entity.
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

                // include the new stone in the win detection.
                var movesAfterPlacement = existingMoves
                    .Append(move)
                    .ToArray();

                var hasWon = WinnerDetector.HasFiveInRow(
                    movesAfterPlacement,
                    currentUserId,
                    command.Row,
                    command.Column);

                if (hasWon)
                {
                    var winningResult =
                        currentUserId == game.BlackPlayerId
                            ? GameResult.BlackWin
                            : GameResult.WhiteWin;

                    game.Finish(
                        winningResult,
                        currentUserId,
                        now);

                    room.MarkFinished(now);

                    // save the result for GameEnded realtime data.
                    settlement = await _settlementService.ApplyAsync(
                        game,
                        now,
                        ct);
                }
                else if (game.IsBoardFull())
                {
                    // draw
                    game.Finish(
                        GameResult.Draw,
                        null,
                        now);

                    room.MarkFinished(now);

                    settlement = await _settlementService.ApplyAsync(
                        game,
                        now,
                        ct);
                }
                else
                {

                    game.AdvanceTurn();
                }

                // save Move, Game, Room, statistics and ratings in one database transaction.
                await _unitOfWork.SaveChangesAsync(ct);

               
                // use moveResult inside the transaction.
                var moveResult = new PlaceMoveResult(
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

                return (
                    Result: moveResult,
                    Settlement: settlement,
                    FinishedAt: game.FinishedAt,
                    RoomId: room.Id,
                    HostUserId: room.HostUserId);
            },
            cancellationToken);


        // DATABASE COMMIT COMPLETED
       
        var result = committed.Result;

        // 13. Broadcast the newly placed stone.
        await _notifier.MovePlacedAsync(
            new MovePlacedEventDto(
                result.GameId,
                result.Move.Id,
                result.Move.MoveNumber,
                result.Move.PlayerUserId,
                result.Move.Row,
                result.Move.Column,
                result.Move.CreatedAt),
            CancellationToken.None);

        if (result.Status == GameStatus.Active
            && result.CurrentTurnUserId.HasValue)
        {
            // game continues, notify next player.
            await _notifier.TurnChangedAsync(
                new TurnChangedEventDto(
                    result.GameId,
                    result.CurrentTurnUserId.Value,
                    result.LastMoveNumber + 1,
                    result.Move.CreatedAt),
                CancellationToken.None);
        }
        else if (result.Status == GameStatus.Finished
            && result.Result.HasValue
            && committed.Settlement is not null
            && committed.FinishedAt.HasValue)
        {
            // game end, notify players and spectators.
            await _notifier.GameEndedAsync(
                new GameEndedEventDto(
                    result.GameId,
                    result.Result.Value,
                    result.WinnerUserId,
                    committed.FinishedAt.Value,
                    committed.Settlement.BlackPlayer,
                    committed.Settlement.WhitePlayer),
                CancellationToken.None);

            // notify lobby/room subscribers.
            await _notifier.RoomUpdatedAsync(
                new RoomUpdatedEventDto(
                    committed.RoomId,
                    RoomStatus.Finished,
                    await _roomRepository.GetActivePlayerCountAsync(
                        committed.RoomId,
                        CancellationToken.None
                    ),
                    _spectatorCounts.GetSpectatorCount(result.GameId),
                    result.GameId,
                    committed.HostUserId,
                    committed.FinishedAt
                ));
        }

        return result;
    }

    // 4. RESIGN

    public async Task<GameDetailsReadModel> ResignAsync(
        Guid gameId,
        CancellationToken cancellationToken = default)
    {
        var currentUserId = GetCurrentUserId();

        var committed = await _unitOfWork.ExecuteInTransactionAsync(
            async ct =>
            {
                var roomId = await _gameRepository.GetRoomIdAsync(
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

                var game = await _gameRepository.GetForMoveAsync(
                    gameId,
                    ct);

                if (game is null)
                {
                    throw AppException.NotFound(
                        ErrorCodes.GameNotFound,
                        "Game was not found.");
                }

                var room = await _roomRepository.GetByIdAsync(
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

                game.Resign(
                    currentUserId,
                    now);

                room.MarkFinished(now);

                var settlement = await _settlementService.ApplyAsync(
                    game,
                    now,
                    ct);

                await _unitOfWork.SaveChangesAsync(ct);

                return (
                    RoomId: room.Id,
                    HostUserId: room.HostUserId,
                    Result: game.Result!.Value,
                    WinnerUserId: game.WinnerUserId,
                    FinishedAt: game.FinishedAt!.Value,
                    Settlement: settlement);
            },
            cancellationToken);

       
        // DATABASE COMMIT COMPLETED

        await _notifier.GameEndedAsync(
            new GameEndedEventDto(
                gameId,
                committed.Result,
                committed.WinnerUserId,
                committed.FinishedAt,
                committed.Settlement.BlackPlayer,
                committed.Settlement.WhitePlayer),
            CancellationToken.None);

   
        await _notifier.RoomUpdatedAsync(
            new RoomUpdatedEventDto(
                committed.RoomId,
                RoomStatus.Finished,
                await _roomRepository.GetActivePlayerCountAsync(
                    committed.RoomId,
                    CancellationToken.None
                ),
                _spectatorCounts.GetSpectatorCount(gameId),
                gameId,
                committed.HostUserId,
                committed.FinishedAt
            ));

   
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
