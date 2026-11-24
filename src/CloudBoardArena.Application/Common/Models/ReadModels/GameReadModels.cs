namespace CloudBoardArena.Application.Common.Models.ReadModels;

public sealed record MoveReadModel(
    Guid Id,
    Guid PlayerUserId,
    int MoveNumber,
    int Row,
    int Column,
    DateTimeOffset CreatedAt
);

public sealed record GameDetailsReadModel(
    Guid GameId,
    Guid RoomId,
    Guid BlackPlayerId,
    Guid WhitePlayerId,
    Guid? CurrentTurnUserId,
    GameStatus Status,
    GameResult? Result,
    Guid? WinnerUserId,
    DateTimeOffset StartedAt,
    DateTimeOffset? FinishedAt,
    int LastMoveNumber,
    bool isCasual,
    IReadOnlyList<MoveReadModel> Moves

)
{
    public Guid? PendingDrawOfferedByUserId { get; init; }

    public DateTimeOffset? PendingDrawOfferedAt { get; init; }
    public bool IsCasual { get; init; }
}
