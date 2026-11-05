using CloudBoardArena.Domain.Games;
using CloudBoardArena.Domain.Lobby;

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
}
