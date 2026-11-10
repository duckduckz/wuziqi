using Microsoft.Extensions.Logging;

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
    private readonly ILogger<GameService> _logger;

    public GameService(
        IGameRepository gameRepository,
        IRoomRepository roomRepository,
        IGameSettlementService settlementService,
        ICurrentUser currentUser,
        IUnitOfWork unitOfWork,
        TimeProvider timeProvider,
        IRealtimeNotifier notifier,
        ISpectatorCountReader spectatorCounts,
        ILogger<GameService> logger)
    {
        _gameRepository = gameRepository;
        _roomRepository = roomRepository;
        _settlementService = settlementService;
        _currentUser = currentUser;
        _unitOfWork = unitOfWork;
        _timeProvider = timeProvider;
        _notifier = notifier;
        _spectatorCounts = spectatorCounts;
        _logger = logger;
    }

    private enum DrawAction
    {
        Offer,
        Accept,
        Decline,
        Cancel
    }

    // 1. get game details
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

        // public games can be viewed by other users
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

    // 2. get game moves
    public async Task<IReadOnlyList<MoveReadModel>> GetMovesAsync(
        Guid gameId,
        CancellationToken cancellationToken = default)
    {
        // check access before returning moves
        var game = await GetGameAsync(
            gameId,
            cancellationToken);

        return game.Moves;
    }

    // 3. place a stone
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



        // start database transaction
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

                // lock the room to prevent concurrent moves
                await _roomRepository.LockRoomAsync(
                    roomId.Value,
                    ct);

                // load the latest game data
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

                // check game status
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

                // only players can place stones
                if (!game.IsPlayer(currentUserId))
                {
                    throw AppException.Forbidden(
                        ErrorCodes.NotGamePlayer,
                        "You are not a player in this game.");
                }

                // check whose turn it is
                if (!game.IsCurrentTurn(currentUserId))
                {
                    throw AppException.Conflict(
                        ErrorCodes.NotYourTurn,
                        "It is not your turn.");
                }

                // get existing moves
                var existingMoves = await _gameRepository.GetMovesAsync(
                    gameId,
                    ct);

                if (existingMoves.Count != game.LastMoveNumber)
                {
                    throw new InvalidOperationException(
                        "Game move history is inconsistent.");
                }

                // check if the cell is empty
                if (existingMoves.Any(move =>
                    move.Row == command.Row
                    && move.Column == command.Column))
                {
                    throw AppException.Conflict(
                        ErrorCodes.CellOccupied,
                        "This board cell is already occupied.");
                }
                // clear any pending draw offer before placing a valid move
                var hadPendingDrawOffer =
                    game.PendingDrawOfferedByUserId.HasValue;

                if (hadPendingDrawOffer)
                {
                    game.ClearDrawOffer();
                }
                // register the move
                var moveNumber = game.RegisterMove(currentUserId);

                var now = _timeProvider.GetUtcNow();

                GameSettlementResult settlement = null;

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

                // include the new move when checking for a win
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

                    // update player statistics and elo
                    settlement = await _settlementService.ApplyAsync(
                        game,
                        now,
                        ct);
                }
                else if (game.IsBoardFull())
                {
                    // finish the game as a draw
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
                    // continue to the next player
                    game.AdvanceTurn();
                }

                // save all changes in one transaction
                await _unitOfWork.SaveChangesAsync(ct);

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
                    HostUserId: room.HostUserId,
                    Visibility: room.Visibility,
                    DrawOfferCleared: hadPendingDrawOffer);
            },
            cancellationToken);

        // database transaction completed
        var result = committed.Result;

        // log the saved move
        _logger.LogInformation(
            "game move committed. GameId={GameId}, MoveNumber={MoveNumber}, PlayerId={PlayerId}",
            result.GameId,
            result.Move.MoveNumber,
            result.Move.PlayerUserId);

        // send the new move to connected clients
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

        // notify players that the pending draw offer was cleared
        if (committed.DrawOfferCleared)
        {
            await _notifier.DrawOfferChangedAsync(
                new DrawOfferChangedEventDto(
                    gameId,
                    null,
                    null,
                    "ClearedByMove"),
                CancellationToken.None);
        }

        if (result.Status == GameStatus.Active
            && result.CurrentTurnUserId.HasValue)
        {
            // notify the next player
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
            // log the finished game
            _logger.LogInformation(
                "game finished. GameId={GameId}, Result={GameResult}, WinnerId={WinnerId}",
                result.GameId,
                result.Result.Value,
                result.WinnerUserId);

            // notify players and spectators
            await _notifier.GameEndedAsync(
                new GameEndedEventDto(
                    result.GameId,
                    result.Result.Value,
                    result.WinnerUserId,
                    committed.FinishedAt.Value,
                    committed.Settlement.BlackPlayer,
                    committed.Settlement.WhitePlayer),
                CancellationToken.None);

            // update the room for connected clients
            await _notifier.RoomUpdatedAsync(
                new RoomUpdatedEventDto(
                    committed.RoomId,
                    RoomStatus.Finished,
                    2,
                    _spectatorCounts.GetSpectatorCount(result.GameId),
                    result.GameId,
                    committed.HostUserId,
                    committed.FinishedAt));
        }

        return result;
    }

    // 4. resign from a game
    public async Task<GameDetailsReadModel> ResignAsync(
        Guid gameId,
        CancellationToken cancellationToken = default)
    {
        var currentUserId = GetCurrentUserId();

        // start database transaction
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

                // lock the room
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

                // check game status
                if (game.Status != GameStatus.Active)
                {
                    throw AppException.Conflict(
                        ErrorCodes.GameAlreadyFinished,
                        "This game has already finished.");
                }

                // only players can resign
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

                // finish the game by resignation
                game.Resign(
                    currentUserId,
                    now);

                room.MarkFinished(now);

                // update statistics and elo
                var settlement = await _settlementService.ApplyAsync(
                    game,
                    now,
                    ct);

                // save all changes
                await _unitOfWork.SaveChangesAsync(ct);

                return (
                    RoomId: room.Id,
                    HostUserId: room.HostUserId,
                    Result: game.Result!.Value,
                    WinnerUserId: game.WinnerUserId,
                    FinishedAt: game.FinishedAt!.Value,
                    Settlement: settlement,
                    Visibility: room.Visibility);
            },
            cancellationToken);

        // database transaction completed

        // log the resignation
        _logger.LogInformation(
            "game finished by resignation. GameId={GameId}, ResigningPlayerId={ResigningPlayerId}, WinnerId={WinnerId}",
            gameId,
            currentUserId,
            committed.WinnerUserId);

        // notify players and spectators
        await _notifier.GameEndedAsync(
            new GameEndedEventDto(
                gameId,
                committed.Result,
                committed.WinnerUserId,
                committed.FinishedAt,
                committed.Settlement.BlackPlayer,
                committed.Settlement.WhitePlayer),
            CancellationToken.None);

        // update the room
        await _notifier.RoomUpdatedAsync(
            new RoomUpdatedEventDto(
                committed.RoomId,
                RoomStatus.Finished,
                2,
                _spectatorCounts.GetSpectatorCount(gameId),
                gameId,
                committed.HostUserId,
                committed.FinishedAt));

        return await GetGameAsync(
            gameId,
            cancellationToken);
    }

    // 5. get the current user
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

    // 6. check board position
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

    //DRAW
    public Task<GameDetailsReadModel> OfferDrawAsync(
        Guid gameId,
        CancellationToken ct = default)
        => ChangeDrawOfferAsync(gameId, DrawAction.Offer, ct);

    public Task<GameDetailsReadModel> AcceptDrawAsync(
        Guid gameId,
        CancellationToken ct = default)
        => ChangeDrawOfferAsync(gameId, DrawAction.Accept, ct);

    public Task<GameDetailsReadModel> DeclineDrawAsync(
        Guid gameId,
        CancellationToken ct = default)
        => ChangeDrawOfferAsync(gameId, DrawAction.Decline, ct);

    public Task<GameDetailsReadModel> CancelDrawAsync(
        Guid gameId,
        CancellationToken ct = default)
        => ChangeDrawOfferAsync(gameId, DrawAction.Cancel, ct);


    private async Task<GameDetailsReadModel>
        ChangeDrawOfferAsync(
            Guid gameId,
            DrawAction action,
            CancellationToken cancellationToken)
    {
        var userId = GetCurrentUserId();

        var committed = await _unitOfWork.ExecuteInTransactionAsync(
            async ct =>
            {
                var roomId = await _gameRepository.GetRoomIdAsync(
                    gameId,
                    ct);

                if (roomId is null)
                {
                    throw AppException.NotFound(
                        ErrorCodes.GameNotFound,
                        "Game was not found.");
                }

                await _roomRepository.LockRoomAsync(
                    roomId.Value,
                    ct);

                var room = await _roomRepository.GetByIdAsync(
                    roomId.Value,
                    ct);

                var game = await _gameRepository.GetForMoveAsync(
                    gameId,
                    ct);

                if (room is null || game is null)
                {
                    throw AppException.NotFound(
                        ErrorCodes.GameNotFound,
                        "Game was not found.");
                }

                if (!game.IsPlayer(userId))
                {
                    throw AppException.Forbidden(
                        ErrorCodes.NotGamePlayer,
                        "Only game players can negotiate a draw.");
                }

                if (game.Status != GameStatus.Active
                    || room.Status != RoomStatus.Playing)
                {
                    throw AppException.Conflict(
                        ErrorCodes.GameAlreadyFinished,
                        "Game is no longer active.");
                }

                var offeredBy =
                    game.PendingDrawOfferedByUserId;

                var now = _timeProvider.GetUtcNow();

                GameSettlementResult settlement = null;

                switch (action)
                {
                    case DrawAction.Offer:
                        if (offeredBy.HasValue)
                        {
                            throw AppException.Conflict(
                                ErrorCodes.ResourceConflict,
                                "A draw offer is already pending.");
                        }

                        game.OfferDraw(userId, now);
                        break;

                    case DrawAction.Accept:
                        if (offeredBy is null
                            || offeredBy == userId)
                        {
                            throw AppException.Conflict(
                                ErrorCodes.ResourceConflict,
                                "No draw offer is available to accept.");
                        }

                        game.AcceptDraw(userId, now);
                        room.MarkFinished(now);

                        settlement = await _settlementService.ApplyAsync(
                            game,
                            now,
                            ct);
                        break;

                    case DrawAction.Decline:
                        if (offeredBy is null
                            || offeredBy == userId)
                        {
                            throw AppException.Conflict(
                                ErrorCodes.ResourceConflict,
                                "No draw offer is available to decline.");
                        }

                        game.DeclineDraw(userId);
                        break;

                    case DrawAction.Cancel:
                        if (offeredBy != userId)
                        {
                            throw AppException.Conflict(
                                ErrorCodes.ResourceConflict,
                                "You have no draw offer to cancel.");
                        }

                        game.CancelDraw(userId);
                        break;
                }

                await _unitOfWork.SaveChangesAsync(ct);

                return (
                    RoomId: room.Id,
                    HostId: room.HostUserId,
                    GameId: game.Id,
                    OfferedBy: game.PendingDrawOfferedByUserId,
                    OfferedAt: game.PendingDrawOfferedAt,
                    FinishedAt: game.FinishedAt,
                    Settlement: settlement);
            },
            cancellationToken);

        // Send realtime updates after commit.
        await _notifier.DrawOfferChangedAsync(
            new DrawOfferChangedEventDto(
                gameId,
                committed.OfferedBy,
                committed.OfferedAt,
                action.ToString()),
            CancellationToken.None);

        if (committed.Settlement is not null
            && committed.FinishedAt.HasValue)
        {
            await _notifier.GameEndedAsync(
                new GameEndedEventDto(
                    gameId,
                    GameResult.Draw,
                    null,
                    committed.FinishedAt.Value,
                    committed.Settlement.BlackPlayer,
                    committed.Settlement.WhitePlayer),
                CancellationToken.None);

            await _notifier.RoomUpdatedAsync(
                new RoomUpdatedEventDto(
                    committed.RoomId,
                    RoomStatus.Finished,
                    2,
                    _spectatorCounts.GetSpectatorCount(gameId),
                    gameId,
                    committed.HostId,
                    committed.FinishedAt),
                CancellationToken.None);
        }

        return await GetGameAsync(
            gameId,
            cancellationToken);
    }
}