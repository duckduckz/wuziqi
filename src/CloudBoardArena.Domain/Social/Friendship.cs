namespace CloudBoardArena.Domain.Social;

public sealed class Friendship
{
    public Guid Id { get; private set; }
    public Guid UserAId { get; private set; }
    public Guid UserBId { get; private set; }
    public DateTimeOffset CreatedAt { get; private set; }

    private Friendship()
    {
        
    }

    public Friendship(Guid id, Guid firstUserId, Guid secondUserId, DateTimeOffset createdAt)
    {
        if (id == Guid.Empty)
        {
            throw new ArgumentException(
                "friendship id cannot be empty",
                nameof(id)
            );
        }

        var pair = FriendshipPair.Normalize(firstUserId, secondUserId);

        Id = id;
        UserAId = pair.UserAId;
        UserBId = pair.UserBId;
        CreatedAt = createdAt;
    }

    public bool Contains(Guid userId)
    {
        return UserAId == userId || UserBId == userId;
    }

    public Guid GetOtherUserId(Guid currentUserId)
    {
        if(UserAId == currentUserId)
        {
            return UserBId;
        }
        if(UserBId == currentUserId)
        {
            return UserAId;
        }
        throw new InvalidOperationException(
            "the specified user is not part of this friendship"
        );

    }


}