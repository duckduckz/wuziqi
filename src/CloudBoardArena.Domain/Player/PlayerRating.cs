namespace CloudBoardArena.Domain.Player;

public sealed class PlayerRating
{
    public const int DefaultInitialRating = 1200;
    public Guid UserId { get; private set; }
    public int Rating { get; private set; }

    public DateTimeOffset? UpdatedAt { get; private set; }

    private PlayerRating()
    {
    }


    public PlayerRating(Guid userId, int initialRating, DateTimeOffset createdAt)
    {
        if (userId == Guid.Empty)
        {
            throw new ArgumentException(
                "user id cannot be empty",
                nameof(userId)
            );
        }

        UserId = userId;
        Rating = initialRating;
        UpdatedAt = createdAt;
    }

    public void ApplyRating(int newRating, DateTimeOffset now)
    {
        Rating = newRating;
        UpdatedAt = now;
    }

}
