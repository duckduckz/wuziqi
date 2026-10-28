namespace CloudBoardArena.Domain.Lobby;

public sealed class RoomPlayer
{
    public Guid Id { get; private set; }

    public Guid RoomId { get; private set; }

    public Guid UserId { get; private set; }

    public DateTimeOffset JoinedAt { get; private set; }

    public DateTimeOffset? LeftAt { get; private set; }


    private RoomPlayer()
    {
    }


    public RoomPlayer(
        Guid id,
        Guid roomId,
        Guid userId,
        DateTimeOffset joinedAt)
    {
        if (id == Guid.Empty)
        {
            throw new ArgumentException(
                "Room player id cannot be empty.",
                nameof(id));
        }

        if (roomId == Guid.Empty)
        {
            throw new ArgumentException(
                "Room id cannot be empty.",
                nameof(roomId));
        }

        if (userId == Guid.Empty)
        {
            throw new ArgumentException(
                "User id cannot be empty.",
                nameof(userId));
        }

        Id = id;
        RoomId = roomId;
        UserId = userId;
        JoinedAt = joinedAt;
    }


    public bool IsActive()
    {
        return LeftAt is null;
    }


    public void Leave(DateTimeOffset now)
    {
        if (!IsActive())
        {
            throw new InvalidOperationException(
                "Room player has already left the room.");
        }

        if (now < JoinedAt)
        {
            throw new ArgumentException(
                "Leave time cannot be before join time.",
                nameof(now));
        }

        LeftAt = now;
    }
}
