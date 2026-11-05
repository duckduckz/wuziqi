namespace CloudBoardArena.Api.Contracts.Games;

public sealed record PlaceMoveRequest(
    int? Row,
    int? Column
);
