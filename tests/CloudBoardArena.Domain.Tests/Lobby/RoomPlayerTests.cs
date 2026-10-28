using CloudBoardArena.Domain.Lobby;

namespace CloudBoardArena.Domain.Tests.Lobby;

public sealed class RoomPlayerTests
{
    [Fact]
    public void NewRoomPlayer_IsActive()
    {
        var roomPlayer = CreateRoomPlayer();

        Assert.True(
            roomPlayer.IsActive());

        Assert.Null(
            roomPlayer.LeftAt);
    }


    [Fact]
    public void ActiveRoomPlayer_CanLeave()
    {
        var joinedAt = DateTimeOffset.UtcNow;
        var leftAt = joinedAt.AddMinutes(5);

        var roomPlayer = CreateRoomPlayer(joinedAt);

        roomPlayer.Leave(leftAt);

        Assert.False(
            roomPlayer.IsActive());

        Assert.Equal(
            leftAt,
            roomPlayer.LeftAt);
    }


    [Fact]
    public void RoomPlayer_CannotLeaveTwice()
    {
        var joinedAt = DateTimeOffset.UtcNow;

        var roomPlayer = CreateRoomPlayer(joinedAt);

        roomPlayer.Leave(
            joinedAt.AddMinutes(1));

        Assert.Throws<InvalidOperationException>(
            () => roomPlayer.Leave(
                joinedAt.AddMinutes(2)));
    }


    [Fact]
    public void LeaveTime_CannotBeBeforeJoinTime()
    {
        var joinedAt = DateTimeOffset.UtcNow;

        var roomPlayer = CreateRoomPlayer(joinedAt);

        Assert.Throws<ArgumentException>(
            () => roomPlayer.Leave(
                joinedAt.AddMinutes(-1)));
    }


    [Fact]
    public void EmptyRoomId_Throws()
    {
        Assert.Throws<ArgumentException>(
            () => new RoomPlayer(
                Guid.NewGuid(),
                Guid.Empty,
                Guid.NewGuid(),
                DateTimeOffset.UtcNow));
    }


    [Fact]
    public void EmptyUserId_Throws()
    {
        Assert.Throws<ArgumentException>(
            () => new RoomPlayer(
                Guid.NewGuid(),
                Guid.NewGuid(),
                Guid.Empty,
                DateTimeOffset.UtcNow));
    }


    private static RoomPlayer CreateRoomPlayer(
        DateTimeOffset? joinedAt = null)
    {
        return new RoomPlayer(
            Guid.NewGuid(),
            Guid.NewGuid(),
            Guid.NewGuid(),
            joinedAt ?? DateTimeOffset.UtcNow);
    }
}
