namespace CloudBoardArena.Api.Contracts.Games;

public sealed record CreateAiGameRequest(
    int? Difficulty);

public sealed record PlaceAiMoveRequest(
    int? Row,
    int? Column,
    int? ExpectedMoveNumber);