using System.Diagnostics.CodeAnalysis;

namespace CloudBoardArena.Domain.Social;

public sealed class FriendRequest
{
    public Guid Id { get; private set; }
    public Guid SenderUserId { get; private set; }
    public Guid ReceiverUserId { get; private set; }
    public FriendRequestStatus Status { get; private set; }
    public DateTimeOffset CreatedAt { get; private set; }
    public DateTimeOffset RespondedAt { get; private set; }

    private FriendRequest()
    {
        
    }

    public FriendRequest(Guid id, Guid senderUserId, Guid receiverUserId, DateTimeOffset createdAt)
    {
        if(id == Guid.Empty)
        {
            throw new ArgumentException(
                "friend request id cannot be empty",
                nameof(id)
            );
        }

        if (senderUserId == Guid.Empty)
        {
            throw new ArgumentException(
                "sender user id cannot be empty",
                nameof(senderUserId)
            );
        }

        if (receiverUserId == Guid.Empty)
        {
            throw new ArgumentException(
                "receiver user id cannot be empty",
                nameof(receiverUserId)
            );
        }

        if (senderUserId == receiverUserId)
        {
            throw new InvalidOperationException(
                "a user cannot send a friend request to themselves"

            );
        }

        Id = id;
        SenderUserId = senderUserId;
        ReceiverUserId = receiverUserId;
        Status = FriendRequestStatus.Pending;
        CreatedAt = createdAt;
    }

    public void Accept(DateTimeOffset now)
    {
        EnsurePending();
        Status = FriendRequestStatus.Accepted;
        RespondedAt = now;
    }

    public void Decline(DateTimeOffset now)
    {
        EnsurePending();
        Status = FriendRequestStatus.Declined;
        RespondedAt = now;
    }

    public void Cancel(DateTimeOffset now)
    {
        EnsurePending();
        Status = FriendRequestStatus.Cancelled;
        RespondedAt = now;
    }

    private void EnsurePending()
    {
        if(Status != FriendRequestStatus.Pending)
        {
            throw new InvalidOperationException(
                $"friend request cannot be changed cause its current status is {Status}"
            );
        }
    }
}