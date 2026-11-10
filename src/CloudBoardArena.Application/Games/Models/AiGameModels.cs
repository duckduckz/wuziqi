namespace CloudBoardArena.Application.Games.Models;

public sealed record AiMoveReadModel(
    int MoveNumber,
    bool IsBot,
    int Row,
    int Column,
    DateTimeOffset CreatedAt);

public sealed record AiMatchReadModel(
    Guid Id,
    AiDifficulty Difficulty,
    GameStatus Status,
    AiMatchResult? Result,
    int LastMoveNumber,
    DateTimeOffset StartedAt,
    DateTimeOffset? FinishedAt,
    IReadOnlyList<AiMoveReadModel> Moves);