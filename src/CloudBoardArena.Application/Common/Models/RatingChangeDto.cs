namespace CloudBoardArena.Application.Common.Models;

public sealed record RatingChangeDto(
    Guid UserId,
    int OldRating,
    int NewRating
);
