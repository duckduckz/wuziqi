namespace CloudBoardArena.Domain.Matchmaking;

public sealed class MatchmakingTicket
{
    public Guid UserId { get; private set; }

    public DateTimeOffset StartedAt { get; private set; }

    public DateTimeOffset ExpiresAt { get; private set; }

    public Guid? RoomId { get; private set; }

    public Guid? GameId { get; private set; }

    private MatchmakingTicket()
    {
    }

    public MatchmakingTicket(
        Guid userId,
        DateTimeOffset now,
        DateTimeOffset expiresAt)
    {
        if (userId == Guid.Empty)
        {
            throw new ArgumentException(
                "User ID is required.",
                nameof(userId));
        }

        UserId = userId;
        BeginSearch(now, expiresAt);
    }

    public bool IsSearching(DateTimeOffset now)
    {
        return GameId is null && ExpiresAt > now;
    }

    public void BeginSearch(
        DateTimeOffset now,
        DateTimeOffset expiresAt)
    {
        if (expiresAt <= now)
        {
            throw new ArgumentException(
                "Expiration must be in the future.");
        }

        StartedAt = now;
        ExpiresAt = expiresAt;
        RoomId = null;
        GameId = null;
    }

    public void Renew(
        DateTimeOffset now,
        DateTimeOffset expiresAt)
    {
        if (!IsSearching(now))
        {
            throw new InvalidOperationException(
                "Only an active search can be renewed.");
        }

        if (expiresAt <= now)
        {
            throw new ArgumentException(
                "Expiration must be in the future.");
        }

        ExpiresAt = expiresAt;
    }

    public void Match(Guid roomId, Guid gameId)
    {
        if (roomId == Guid.Empty || gameId == Guid.Empty)
        {
            throw new ArgumentException(
                "Room and game IDs are required.");
        }

        RoomId = roomId;
        GameId = gameId;
    }

    public void Cancel(DateTimeOffset now)
    {
        if (GameId is not null)
        {
            throw new InvalidOperationException(
                "A matched ticket cannot be cancelled.");
        }

        ExpiresAt = now;
    }
}
