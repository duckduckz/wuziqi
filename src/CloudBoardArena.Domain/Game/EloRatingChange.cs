namespace CloudBoardArena.Domain.Games;

public sealed record EloRatingChange(
    int PlayerAOldRating,
    int PlayerANewRating,
    int PlayerADelta,
    int PlayerBOldRating,
    int PlayerBNewRating,
    int PlayerBDelta
);
