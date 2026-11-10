namespace CloudBoardArena.Application.Common.Models.ReadModels;

public sealed record RatingHistoryPointReadModel(
    Guid GameId,
    int OldRating,
    int NewRating,
    int Change,
    DateTimeOffset ChangedAt);