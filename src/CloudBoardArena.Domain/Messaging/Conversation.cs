namespace CloudBoardArena.Domain.Messaging;

public sealed class Conversation
{
    public Guid Id { get; private set; }

    public Guid UserAId { get; private set; }

    public Guid UserBId { get; private set; }

    public DateTimeOffset CreatedAt { get; private set; }

    public DateTimeOffset? LastMessageAt { get; private set; }


    private Conversation()
    {
    }


    public Conversation(
        Guid id,
        Guid firstUserId,
        Guid secondUserId,
        DateTimeOffset createdAt)
    {
        if (id == Guid.Empty)
        {
            throw new ArgumentException(
                "Conversation id cannot be empty.",
                nameof(id));
        }

        if (firstUserId == Guid.Empty)
        {
            throw new ArgumentException(
                "First user id cannot be empty.",
                nameof(firstUserId));
        }

        if (secondUserId == Guid.Empty)
        {
            throw new ArgumentException(
                "Second user id cannot be empty.",
                nameof(secondUserId));
        }

        if (firstUserId == secondUserId)
        {
            throw new InvalidOperationException(
                "A user cannot create a conversation with themselves.");
        }

        if (firstUserId.CompareTo(secondUserId) < 0)
        {
            UserAId = firstUserId;
            UserBId = secondUserId;
        }
        else
        {
            UserAId = secondUserId;
            UserBId = firstUserId;
        }

        Id = id;
        CreatedAt = createdAt;
    }


    public bool ContainsUser(Guid userId)
    {
        return userId == UserAId
            || userId == UserBId;
    }


    public Guid GetOtherUserId(Guid currentUserId)
    {
        if (currentUserId == UserAId)
        {
            return UserBId;
        }

        if (currentUserId == UserBId)
        {
            return UserAId;
        }

        throw new InvalidOperationException(
            "User does not belong to this conversation.");
    }


    public void UpdateLastMessageAt(
        DateTimeOffset timestamp)
    {
        if (timestamp < CreatedAt)
        {
            throw new ArgumentException(
                "Last message time cannot be before conversation creation time.",
                nameof(timestamp));
        }

        if (LastMessageAt.HasValue
            && timestamp < LastMessageAt.Value)
        {
            throw new InvalidOperationException(
                "Last message time cannot move backwards.");
        }

        LastMessageAt = timestamp;
    }
}
