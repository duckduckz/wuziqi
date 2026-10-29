namespace CloudBoardArena.Domain.Notifications;

public sealed class GameInvite
{
    public Guid Id { get; private set; }

    public Guid InviterUserId { get; private set; }

    public Guid InviteeUserId { get; private set; }

    public Guid RoomId { get; private set; }

    public GameInviteStatus Status { get; private set; }

    public DateTimeOffset CreatedAt { get; private set; }

    public DateTimeOffset? RespondedAt { get; private set; }

    public DateTimeOffset? ExpiresAt { get; private set; }


    private GameInvite()
    {
    }


    public GameInvite(
        Guid id,
        Guid inviterUserId,
        Guid inviteeUserId,
        Guid roomId,
        DateTimeOffset createdAt,
        DateTimeOffset? expiresAt = null)
    {
        if (id == Guid.Empty)
        {
            throw new ArgumentException(
                "Game invite id cannot be empty.",
                nameof(id));
        }

        if (inviterUserId == Guid.Empty)
        {
            throw new ArgumentException(
                "Inviter user id cannot be empty.",
                nameof(inviterUserId));
        }

        if (inviteeUserId == Guid.Empty)
        {
            throw new ArgumentException(
                "Invitee user id cannot be empty.",
                nameof(inviteeUserId));
        }

        if (roomId == Guid.Empty)
        {
            throw new ArgumentException(
                "Room id cannot be empty.",
                nameof(roomId));
        }

        if (inviterUserId == inviteeUserId)
        {
            throw new InvalidOperationException(
                "A user cannot invite themselves.");
        }

        if (expiresAt.HasValue
            && expiresAt.Value <= createdAt)
        {
            throw new ArgumentException(
                "Game invite expiration time must be after creation time.",
                nameof(expiresAt));
        }

        Id = id;
        InviterUserId = inviterUserId;
        InviteeUserId = inviteeUserId;
        RoomId = roomId;

        Status = GameInviteStatus.Pending;

        CreatedAt = createdAt;
        ExpiresAt = expiresAt;
    }


    public bool IsExpired(
        DateTimeOffset now)
    {
        return Status == GameInviteStatus.Pending
            && ExpiresAt.HasValue
            && now >= ExpiresAt.Value;
    }


    public void Accept(
        DateTimeOffset now)
    {
        EnsureCanBeHandled(now);

        Status = GameInviteStatus.Accepted;
        RespondedAt = now;
    }


    public void Decline(
        DateTimeOffset now)
    {
        EnsureCanBeHandled(now);

        Status = GameInviteStatus.Declined;
        RespondedAt = now;
    }


    public void Cancel(
        DateTimeOffset now)
    {
        EnsureCanBeHandled(now);

        Status = GameInviteStatus.Cancelled;
        RespondedAt = now;
    }


    public void Expire(
        DateTimeOffset now)
    {
        EnsurePending();
        EnsureTimestampNotBeforeCreation(now);

        if (!ExpiresAt.HasValue)
        {
            throw new InvalidOperationException(
                "This game invite does not have an expiration time.");
        }

        if (now < ExpiresAt.Value)
        {
            throw new InvalidOperationException(
                "Game invite cannot expire before its expiration time.");
        }

        Status = GameInviteStatus.Expired;
        RespondedAt = now;
    }


    private void EnsureCanBeHandled(
        DateTimeOffset now)
    {
        EnsurePending();
        EnsureTimestampNotBeforeCreation(now);

        if (IsExpired(now))
        {
            throw new InvalidOperationException(
                "Game invite has expired.");
        }
    }


    private void EnsurePending()
    {
        if (Status != GameInviteStatus.Pending)
        {
            throw new InvalidOperationException(
                $"Game invite cannot be changed because its current status is {Status}.");
        }
    }


    private void EnsureTimestampNotBeforeCreation(
        DateTimeOffset timestamp)
    {
        if (timestamp < CreatedAt)
        {
            throw new ArgumentException(
                "Game invite action time cannot be before creation time.",
                nameof(timestamp));
        }
    }
}
