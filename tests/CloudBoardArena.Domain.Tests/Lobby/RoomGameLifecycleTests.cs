namespace CloudBoardArena.Domain.Tests.Lobby;

public sealed class RoomGameLifecycleTests
{
    [Fact]
    public void StartingGame_MakesRoomPlaying()
    {
        var hostId = Guid.NewGuid();
        var guestId = Guid.NewGuid();
        var roomId = Guid.NewGuid();

        var createdAt = DateTimeOffset.UtcNow;
        var startedAt = createdAt.AddMinutes(1);


        var room = new Room(
            roomId,
            hostId,
            "Test Room",
            RoomVisibility.Public,
            createdAt);


        var game = new Game(
            Guid.NewGuid(),
            roomId,
            hostId,
            guestId,
            startedAt);


        room.MarkPlaying(startedAt);


        Assert.Equal(
            RoomStatus.Playing,
            room.Status);

        Assert.False(room.CanJoin());

        Assert.Equal(
            GameStatus.Active,
            game.Status);

        Assert.Equal(
            hostId,
            game.BlackPlayerId);

        Assert.Equal(
            guestId,
            game.WhitePlayerId);

        Assert.Equal(
            hostId,
            game.CurrentTurnUserId);
    }


    [Fact]
    public void GuestResigns_GameAndRoomCanFinish()
    {
        var hostId = Guid.NewGuid();
        var guestId = Guid.NewGuid();
        var roomId = Guid.NewGuid();

        var createdAt = DateTimeOffset.UtcNow;
        var startedAt = createdAt.AddMinutes(1);
        var finishedAt = startedAt.AddMinutes(2);


        var room = new Room(
            roomId,
            hostId,
            "Test Room",
            RoomVisibility.Public,
            createdAt);


        var game = new Game(
            Guid.NewGuid(),
            roomId,
            hostId,
            guestId,
            startedAt);


        room.MarkPlaying(startedAt);

        game.Resign(guestId, finishedAt);

        room.MarkFinished(finishedAt);


        Assert.Equal(
            GameStatus.Finished,
            game.Status);

        Assert.Equal(
            GameResult.Forfeit,
            game.Result);

        Assert.Equal(
            hostId,
            game.WinnerUserId);

        Assert.Null(game.CurrentTurnUserId);

        Assert.Equal(
            RoomStatus.Finished,
            room.Status);
    }


    [Fact]
    public void FinishedRoom_CanCloseAfterPlayersLeave()
    {
        var createdAt = DateTimeOffset.UtcNow;

        var room = new Room(
            Guid.NewGuid(),
            Guid.NewGuid(),
            "Test Room",
            RoomVisibility.Public,
            createdAt);


        room.MarkPlaying(createdAt.AddMinutes(1));
        room.MarkFinished(createdAt.AddMinutes(2));
        room.Close(createdAt.AddMinutes(3));


        Assert.Equal(
            RoomStatus.Closed,
            room.Status);

        Assert.NotNull(room.ClosedAt);
    }


    [Fact]
    public void FinishedRoom_CanStartAnotherRound()
    {
        var createdAt = DateTimeOffset.UtcNow;

        var room = new Room(
            Guid.NewGuid(),
            Guid.NewGuid(),
            "Reusable Test Room",
            RoomVisibility.Public,
            createdAt);

        var firstStart = createdAt.AddMinutes(1);
        var firstFinish = createdAt.AddMinutes(5);
        var secondStart = createdAt.AddMinutes(6);

        room.MarkPlaying(firstStart);
        room.MarkFinished(firstFinish);

        Assert.True(room.CanJoin());
        Assert.Equal(RoomStatus.Finished, room.Status);
        Assert.Equal(firstFinish, room.FinishedAt);

        // Begin a second round.
        room.MarkPlaying(secondStart);

        Assert.Equal(RoomStatus.Playing, room.Status);
        Assert.Equal(secondStart, room.StartedAt);
        Assert.Null(room.FinishedAt);

        // The room itself is still the same room.
        Assert.Equal(
            "Reusable Test Room",
            room.Name);

        // A third round can become possible when #2 finishes.
        room.MarkFinished(secondStart.AddMinutes(3));

        Assert.Equal(RoomStatus.Finished, room.Status);
        Assert.True(room.CanJoin());
    }

    [Fact]
    public void FinishedRoom_CanTransferHost()
    {
        var originalHost = Guid.NewGuid();
        var newHost = Guid.NewGuid();
        var now = DateTimeOffset.UtcNow;

        var room = new Room(
            Guid.NewGuid(),
            originalHost,
            "Host Transfer Test",
            RoomVisibility.Public,
            now);

        room.MarkPlaying(now.AddMinutes(1));
        room.MarkFinished(now.AddMinutes(2));

        room.TransferHost(newHost);

        Assert.Equal(newHost, room.HostUserId);
        Assert.Equal(RoomStatus.Finished, room.Status);
    }

}
