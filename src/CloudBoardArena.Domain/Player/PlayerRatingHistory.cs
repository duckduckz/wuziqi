namespace CloudBoardArena.Domain.Player;

public sealed class PlayerRatingHistory
{
    public Guid Id { get; private set; }
    public Guid UserId { get; private set; }
    public Guid GameId { get; private set; }

    public int OldRating { get; private set; }
    public int NewRating { get; private set; }

    public DateTimeOffset ChangedAt { get; private set; }

    private PlayerRatingHistory()
    {
    }

    public PlayerRatingHistory(
        Guid id,
        Guid userId,
        Guid gameId,
        int oldRating,
        int newRating,
        DateTimeOffset changedAt)
    {
        if (id == Guid.Empty
            || userId == Guid.Empty
            || gameId == Guid.Empty)
        {
            throw new ArgumentException(
                "History identifiers cannot be empty.");
        }

        Id = id;
        UserId = userId;
        GameId = gameId;
        OldRating = oldRating;
        NewRating = newRating;
        ChangedAt = changedAt;
    }
}