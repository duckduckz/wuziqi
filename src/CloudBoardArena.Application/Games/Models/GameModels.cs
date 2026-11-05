namespace CloudBoardArena.Application.Games.Models;

public sealed record PlaceMoveCommand(
    int Row,
    int Column);


public sealed record PlaceMoveResult(
    Guid GameId,
    MoveReadModel Move,
    GameStatus Status,
    Guid? CurrentTurnUserId,
    GameResult? Result,
    Guid? WinnerUserId,
    int LastMoveNumber);
