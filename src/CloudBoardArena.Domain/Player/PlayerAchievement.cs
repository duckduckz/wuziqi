namespace CloudBoardArena.Domain.Player;

public sealed class PlayerAchievement
{
    public Guid Id { get; private set; }
    public Guid UserId { get; private set; }
    public AchievementCode Code { get; private set; }
    public DateTimeOffset UnlockedAt { get; private set; }

    private PlayerAchievement()
    {
    }

    public PlayerAchievement(
        Guid id,
        Guid userId,
        AchievementCode code,
        DateTimeOffset unlockedAt)
    {
        if (id == Guid.Empty || userId == Guid.Empty)
        {
            throw new ArgumentException(
                "Achievement identifiers are required.");
        }

        Id = id;
        UserId = userId;
        Code = code;
        UnlockedAt = unlockedAt;
    }
}