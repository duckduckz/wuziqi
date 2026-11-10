namespace CloudBoardArena.Application.Common.Models.ReadModels;

public sealed record AiMoveReadModel(
    Guid Id,
    int MoveNumber,
    bool IsBot,
    int Row,
    int Column,
    DateTimeOffset CreatedAt);

public sealed record AiMatchReadModel(
    Guid Id,
    Guid UserId,
    AiDifficulty Difficulty,
    GameStatus Status,
    AiMatchResult? Result,
    int LastMoveNumber,
    DateTimeOffset StartedAt,
    DateTimeOffset? FinishedAt,
    IReadOnlyList<AiMoveReadModel> Moves);

public sealed record AiMatchSummaryReadModel(
    Guid Id,
    AiDifficulty Difficulty,
    GameStatus Status,
    AiMatchResult? Result,
    int LastMoveNumber,
    DateTimeOffset StartedAt,
    DateTimeOffset? FinishedAt);