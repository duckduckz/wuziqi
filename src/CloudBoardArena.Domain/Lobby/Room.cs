namespace CloudBoardArena.Domain.Lobby;

public sealed class Room
{
    public const int MaxNameLength = 100;
    public const int MaxPasswordHashLength = 255;

    public Guid Id { get; private set; }

    public Guid HostUserId { get; private set; }

    public string Name { get; private set; } = string.Empty;

    public RoomVisibility Visibility { get; private set; }

    public RoomStatus Status { get; private set; }

    public string PasswordHash { get; private set; }

    public bool AllowSpectators { get; private set; }

    public DateTimeOffset CreatedAt { get; private set; }

    public DateTimeOffset? StartedAt { get; private set; }

    public DateTimeOffset? FinishedAt { get; private set; }

    public DateTimeOffset? ClosedAt { get; private set; }
    public const int MaxPlayers = 2;


    private Room()
    {
    }


    public Room(
        Guid id,
        Guid hostUserId,
        string name,
        RoomVisibility visibility,
        DateTimeOffset createdAt,
        bool allowSpectators = true,
        string passwordHash = null)
    {
        if (id == Guid.Empty)
        {
            throw new ArgumentException(
                "Room id cannot be empty.",
                nameof(id));
        }

        if (hostUserId == Guid.Empty)
        {
            throw new ArgumentException(
                "Host user id cannot be empty.",
                nameof(hostUserId));
        }

        if (string.IsNullOrWhiteSpace(name))
        {
            throw new ArgumentException(
                "Room name cannot be empty.",
                nameof(name));
        }

        var normalizedName = name.Trim();

        if (normalizedName.Length > MaxNameLength)
        {
            throw new ArgumentException(
                $"Room name cannot exceed {MaxNameLength} characters.",
                nameof(name));
        }

        if (passwordHash is not null)
        {
            if (string.IsNullOrWhiteSpace(passwordHash))
            {
                throw new ArgumentException(
                    "Password hash cannot be empty or whitespace.",
                    nameof(passwordHash));
            }

            if (passwordHash.Length > MaxPasswordHashLength)
            {
                throw new ArgumentException(
                    $"Password hash cannot exceed {MaxPasswordHashLength} characters.",
                    nameof(passwordHash));
            }
        }

        Id = id;
        HostUserId = hostUserId;
        Name = normalizedName;
        Visibility = visibility;
        AllowSpectators = allowSpectators;
        PasswordHash = passwordHash;

        Status = RoomStatus.Waiting;
        CreatedAt = createdAt;
    }

    public bool CanSpectate()
    {
        return AllowSpectators && Status == RoomStatus.Playing;
    }


    public bool CanJoin()
    {
        return Status == RoomStatus.Waiting || Status == RoomStatus.Finished;
    }


    public bool IsClosed()
    {
        return Status == RoomStatus.Closed;
    }


    public void MarkPlaying(DateTimeOffset now)
    {
        if (Status != RoomStatus.Waiting && Status != RoomStatus.Finished)
        {
            throw new InvalidOperationException(
                $"Room cannot start another game from status {Status}.");
        }

        if (now < CreatedAt)
        {
            throw new ArgumentException(
                "Room start time cannot be before its creation time.",
                nameof(now));
        }

        if (StartedAt.HasValue && now < StartedAt.Value)
        {
            throw new ArgumentException(
                "A new game cannot start before the previous one.",
                nameof(now)
            );
        }

        if (FinishedAt.HasValue && now < FinishedAt.Value)
        {
            throw new ArgumentException(
                "Arematch cannot start before the previous game finished.",
                nameof(now)
            );
        }

        Status = RoomStatus.Playing;
        StartedAt = now;
        FinishedAt = null;
        ClosedAt = null;
    }


    public void MarkFinished(DateTimeOffset now)
    {
        if (Status != RoomStatus.Playing)
        {
            throw new InvalidOperationException(
                $"Room cannot be finished because its current status is {Status}.");
        }

        if (StartedAt is not null && now < StartedAt)
        {
            throw new ArgumentException(
                "Room finish time cannot be before its start time.",
                nameof(now));
        }

        Status = RoomStatus.Finished;
        FinishedAt = now;
    }


    public void TransferHost(Guid newHostUserId)
    {
        if (newHostUserId == Guid.Empty)
        {
            throw new ArgumentException(
                "New host user id cannot be empty.",
                nameof(newHostUserId));
        }

        if (Status == RoomStatus.Closed)
        {
            throw new InvalidOperationException(
                "A closed room cannot change host.");
        }

        if (Status == RoomStatus.Playing)
        {
            throw new InvalidOperationException(
                "Host cannot be transferred while the room is actively playing.");
        }

        if (newHostUserId == HostUserId)
        {
            throw new InvalidOperationException(
                "The specified user is already the room host.");
        }

        HostUserId = newHostUserId;
    }


    public void Close(DateTimeOffset now)
    {
        if (Status == RoomStatus.Closed)
        {
            throw new InvalidOperationException(
                "Room is already closed.");
        }

        if (Status == RoomStatus.Playing)
        {
            throw new InvalidOperationException(
                "A playing room must finish the game before it can be closed.");
        }

        if (now < CreatedAt)
        {
            throw new ArgumentException(
                "Room close time cannot be before its creation time.",
                nameof(now));
        }

        if (FinishedAt is not null && now < FinishedAt)
        {
            throw new ArgumentException(
                "Room close time cannot be before its finish time.",
                nameof(now));
        }

        Status = RoomStatus.Closed;
        ClosedAt = now;
    }

    public void SetSpectatorPermission(bool allowSpectators)
    {
        if (Status == RoomStatus.Closed)
        {
            throw new InvalidOperationException(
                "spectator permission cannot be changed for a closed room"
            );
        }
        AllowSpectators = allowSpectators;
    }

    public void UpdateSettings(
        string name,
        RoomVisibility visibility,
        bool allowSpectators,
        string passwordHash
    )
    {
        if (Status != RoomStatus.Waiting && Status != RoomStatus.Finished)
        {
            throw new InvalidOperationException(
                "Room settings can only be changed between matches."
            );
        }

        if (string.IsNullOrWhiteSpace(name) || name.Trim().Length > MaxNameLength)
        {
            throw new ArgumentException(
                "room name must contain 1 to 100 characters",
                nameof(name)
            );
        }

        if (!Enum.IsDefined(visibility))
        {
            throw new ArgumentOutOfRangeException(
                nameof(visibility)
            );
        }
        if (visibility == RoomVisibility.Private && string.IsNullOrWhiteSpace(passwordHash))
        {
            throw new ArgumentException(
                "private rooms require a password hash."
            );
        }

        if (passwordHash?.Length > MaxPasswordHashLength)
        {
            throw new ArgumentException(
                "password hash is too long"
            );
        }

        Name = name.Trim();
        Visibility = visibility;
        AllowSpectators = allowSpectators;

        PasswordHash = visibility == RoomVisibility.Private ? passwordHash : null;
    }
}
