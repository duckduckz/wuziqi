namespace CloudBoardArena.Domain.Social;

public readonly struct FriendshipPair
{
    public Guid UserAId { get; }
    public Guid UserBId { get; }

    private FriendshipPair(Guid userAId, Guid userBId)
    {
        UserAId = userAId;
        UserBId = userBId;

    }

    public static FriendshipPair Normalize(Guid firstUserId, Guid secondUserId)
    {
        if (firstUserId == Guid.Empty)
        {
            throw new ArgumentException(
                "first user id cannot be empty",
                nameof(firstUserId)
            );
        }
        if (secondUserId == Guid.Empty)
        {
            throw new ArgumentException(
                "second user id cannot be empty",
                nameof(secondUserId)
            );
        }

        if (firstUserId == secondUserId)
        {
            throw new InvalidOperationException(
                "a friendship requires two different users"
            );
        }

        return firstUserId.CompareTo(secondUserId) < 0
            ? new FriendshipPair(firstUserId, secondUserId)
            : new FriendshipPair(secondUserId, firstUserId);
    }

    public bool Contains(Guid userId)
    {
        return UserAId == userId || UserBId == userId;
    }

    public Guid GetOtherUserId(Guid currentUserId)
    {
        if (UserAId == currentUserId)
        {
            return UserBId;
        }
        if (UserBId == currentUserId)
        {
            return UserAId;
        }
        throw new InvalidOperationException(
            "the sepecified user is not part of this friendship."
        );
    }
}
