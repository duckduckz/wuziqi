namespace CloudBoardArena.Domain.Social;

public sealed class UserBlock
{
    public Guid Id { get; private set; }
    public Guid BlockerUserId { get; private set; }
    public Guid BlockedUserId { get; private set; }
    public DateTimeOffset CreatedAt { get; private set; }

    private UserBlock()
    {
        
    }

    public UserBlock(Guid id, Guid blockerUserId, Guid blockedUserId, DateTimeOffset createdAt)
    {
        if (id == Guid.Empty)
        {
            throw new ArgumentException(
                "user block id cannot be empty",
                nameof(id)
            );
        }
        if (blockerUserId == Guid.Empty)
        {
            throw new ArgumentException(
                "blocker user id cannot be empty",
                nameof(blockerUserId)
            );
        }

        if (blockedUserId == Guid.Empty)
        {
            throw new ArgumentException(
                "blocked user id cannot be empty",
                nameof(blockedUserId)
            );
        }

        if (blockerUserId == blockedUserId)
        {
            throw new InvalidOperationException(
                "a user cannot block themselves"
            );
        }

        Id = id;
        BlockerUserId = blockerUserId;
        BlockedUserId = blockedUserId;
        CreatedAt = createdAt;
    }
}