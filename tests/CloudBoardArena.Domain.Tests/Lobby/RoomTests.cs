namespace CloudBoardArena.Domain.Tests.Lobby;

public sealed class RoomTests
{
    [Fact]
    public void NewRoom_StartsAsWaiting()
    {
        var room = CreateRoom();

        Assert.Equal(
            RoomStatus.Waiting,
            room.Status);

        Assert.Null(room.StartedAt);
        Assert.Null(room.FinishedAt);
        Assert.Null(room.ClosedAt);
    }


    [Fact]
    public void WaitingRoom_CanBeJoined()
    {
        var room = CreateRoom();

        Assert.True(room.CanJoin());
    }


    [Fact]
    public void WaitingRoom_CanBeMarkedAsPlaying()
    {
        var createdAt = DateTimeOffset.UtcNow;
        var startedAt = createdAt.AddMinutes(1);

        var room = CreateRoom(createdAt);

        room.MarkPlaying(startedAt);

        Assert.Equal(
            RoomStatus.Playing,
            room.Status);

        Assert.Equal(
            startedAt,
            room.StartedAt);

        Assert.False(room.CanJoin());
    }



    [Fact]
    public void PlayingRoom_CanBeMarkedAsFinished()
    {
        var createdAt = DateTimeOffset.UtcNow;
        var startedAt = createdAt.AddMinutes(1);
        var finishedAt = startedAt.AddMinutes(10);

        var room = CreateRoom(createdAt);

        room.MarkPlaying(startedAt);
        room.MarkFinished(finishedAt);

        Assert.Equal(
            RoomStatus.Finished,
            room.Status);

        Assert.Equal(
            finishedAt,
            room.FinishedAt);

        // finished rooms can accept players for another match.
        Assert.True(room.CanJoin());
    }


    [Fact]
    public void PlayingRoom_WithSpectatorsAllowed_CanBeSpectated()
    {
        var createdAt = DateTimeOffset.UtcNow;

        var room = new Room(
            Guid.NewGuid(),
            Guid.NewGuid(),
            "Test Room",
            RoomVisibility.Public,
            createdAt,
            allowSpectators: true
        );

        room.MarkPlaying(createdAt.AddMinutes(1));

        Assert.True(room.CanSpectate());
    }

    [Fact]
    public void PlayingRoom_withSpectatorDisabled_CannotBeSpectated()
    {
        var createdAt = DateTimeOffset.UtcNow;
        var room = new Room(
            Guid.NewGuid(),
            Guid.NewGuid(),
            "test room",
            RoomVisibility.Public,
            createdAt,
            allowSpectators: false
        );

        room.MarkPlaying(createdAt.AddMinutes(1));
        Assert.False(room.CanSpectate());
    }

    [Fact]
    public void WaitingRoom_CannotBeSpectated()
    {
        var room = CreateRoom();
        Assert.False(room.CanSpectate());
    }


    [Fact]
    public void WaitingRoom_CannotBeMarkedAsFinished()
    {
        var room = CreateRoom();

        Assert.Throws<InvalidOperationException>(
            () => room.MarkFinished(
                DateTimeOffset.UtcNow));
    }



    [Fact]
    public void FinishedRoom_CanBeMarkedAsPlayingAgain()
    {
        var createdAt = DateTimeOffset.UtcNow;

        var firstStartedAt = createdAt.AddMinutes(1);
        var firstFinishedAt = createdAt.AddMinutes(10);
        var secondStartedAt = createdAt.AddMinutes(20);

        var room = CreateRoom(createdAt);

        // game 1 starts.
        room.MarkPlaying(firstStartedAt);

        // game 1 finishes.
        room.MarkFinished(firstFinishedAt);

        Assert.Equal(
            RoomStatus.Finished,
            room.Status);

        Assert.True(room.CanJoin());

        // Game 2 starts in the same room.
        room.MarkPlaying(secondStartedAt);

        Assert.Equal(
            RoomStatus.Playing,
            room.Status);

        Assert.Equal(
            secondStartedAt,
            room.StartedAt);

        // previous round finish timestamp is reset.
        Assert.Null(room.FinishedAt);

        // players cannot join during an active game.
        Assert.False(room.CanJoin());
    }



    [Fact]
    public void Host_CanBeTransferredInWaitingRoom()
    {
        var originalHostId = Guid.NewGuid();
        var newHostId = Guid.NewGuid();

        var room = CreateRoom(
            hostUserId: originalHostId);

        room.TransferHost(newHostId);

        Assert.Equal(
            newHostId,
            room.HostUserId);

        Assert.Equal(
            RoomStatus.Waiting,
            room.Status);
    }


    [Fact]
    public void Host_CanBeTransferredInFinishedRoom()
    {
        var createdAt = DateTimeOffset.UtcNow;

        var room = CreateRoom(
            createdAt: createdAt);

        room.MarkPlaying(
            createdAt.AddMinutes(1));

        room.MarkFinished(
            createdAt.AddMinutes(10));

        var newHostId = Guid.NewGuid();

        room.TransferHost(newHostId);

        Assert.Equal(
            newHostId,
            room.HostUserId);

        Assert.Equal(
            RoomStatus.Finished,
            room.Status);
    }


    [Fact]
    public void Host_CannotBeTransferredWhilePlaying()
    {
        var createdAt = DateTimeOffset.UtcNow;

        var room = CreateRoom(
            createdAt: createdAt);

        room.MarkPlaying(
            createdAt.AddMinutes(1));

        Assert.Throws<InvalidOperationException>(
            () => room.TransferHost(
                Guid.NewGuid()));
    }


    [Fact]
    public void Host_CannotBeTransferredToSameUser()
    {
        var hostUserId = Guid.NewGuid();

        var room = CreateRoom(
            hostUserId: hostUserId);

        Assert.Throws<InvalidOperationException>(
            () => room.TransferHost(
                hostUserId));
    }


    [Fact]
    public void WaitingRoom_CanBeClosedWhenEmpty()
    {
        var createdAt = DateTimeOffset.UtcNow;
        var closedAt = createdAt.AddMinutes(1);

        var room = CreateRoom(
            createdAt: createdAt);

        room.Close(closedAt);

        Assert.Equal(
            RoomStatus.Closed,
            room.Status);

        Assert.Equal(
            closedAt,
            room.ClosedAt);

        Assert.False(room.CanJoin());
    }


    [Fact]
    public void FinishedRoom_CanBeClosedWhenEmpty()
    {
        var createdAt = DateTimeOffset.UtcNow;

        var room = CreateRoom(
            createdAt: createdAt);

        room.MarkPlaying(
            createdAt.AddMinutes(1));

        room.MarkFinished(
            createdAt.AddMinutes(10));

        var closedAt = createdAt.AddMinutes(11);

        room.Close(closedAt);

        Assert.Equal(
            RoomStatus.Closed,
            room.Status);

        Assert.Equal(
            closedAt,
            room.ClosedAt);
    }


    [Fact]
    public void PlayingRoom_CannotBeClosedDirectly()
    {
        var createdAt = DateTimeOffset.UtcNow;

        var room = CreateRoom(
            createdAt: createdAt);

        room.MarkPlaying(
            createdAt.AddMinutes(1));

        Assert.Throws<InvalidOperationException>(
            () => room.Close(
                createdAt.AddMinutes(2)));
    }


    [Fact]
    public void ClosedRoom_CannotBeClosedAgain()
    {
        var createdAt = DateTimeOffset.UtcNow;

        var room = CreateRoom(
            createdAt: createdAt);

        room.Close(
            createdAt.AddMinutes(1));

        Assert.Throws<InvalidOperationException>(
            () => room.Close(
                createdAt.AddMinutes(2)));
    }


    [Fact]
    public void ClosedRoom_CannotChangeHost()
    {
        var createdAt = DateTimeOffset.UtcNow;

        var room = CreateRoom(
            createdAt: createdAt);

        room.Close(
            createdAt.AddMinutes(1));

        Assert.Throws<InvalidOperationException>(
            () => room.TransferHost(
                Guid.NewGuid()));
    }

    [Fact]
    public void HostCanChangeSpectatorPermission()
    {
        var room = CreateRoom();
        room.SetSpectatorPermission(false);
        Assert.False(room.AllowSpectators);
        room.SetSpectatorPermission(true);
        Assert.True(room.AllowSpectators);

    }

    [Fact]
    public void RoomName_IsTrimmed()
    {
        var room = new Room(
            Guid.NewGuid(),
            Guid.NewGuid(),
            "   Yaya's Room   ",
            RoomVisibility.Public,
            DateTimeOffset.UtcNow);

        Assert.Equal(
            "Yaya's Room",
            room.Name);
    }


    [Fact]
    public void EmptyRoomName_Throws()
    {
        Assert.Throws<ArgumentException>(
            () => new Room(
                Guid.NewGuid(),
                Guid.NewGuid(),
                "   ",
                RoomVisibility.Public,
                DateTimeOffset.UtcNow));
    }


    private static Room CreateRoom(
        DateTimeOffset? createdAt = null,
        Guid? hostUserId = null)
    {
        return new Room(
            Guid.NewGuid(),
            hostUserId ?? Guid.NewGuid(),
            "Test Room",
            RoomVisibility.Public,
            createdAt ?? DateTimeOffset.UtcNow);
    }
}
