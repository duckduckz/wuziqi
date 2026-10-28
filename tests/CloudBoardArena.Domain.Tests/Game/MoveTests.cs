using CloudBoardArena.Domain.Games;

namespace CloudBoardArena.Domain.Tests.Games;

public sealed class MoveTests
{
    [Theory]
    [InlineData(-1)]
    [InlineData(15)]
    public void InvalidRow_Throws(
        int row)
    {
        Assert.Throws<ArgumentOutOfRangeException>(
            () => new Move(
                Guid.NewGuid(),
                Guid.NewGuid(),
                Guid.NewGuid(),
                1,
                row,
                7,
                DateTimeOffset.UtcNow));
    }


    [Theory]
    [InlineData(-1)]
    [InlineData(15)]
    public void InvalidColumn_Throws(
        int column)
    {
        Assert.Throws<ArgumentOutOfRangeException>(
            () => new Move(
                Guid.NewGuid(),
                Guid.NewGuid(),
                Guid.NewGuid(),
                1,
                7,
                column,
                DateTimeOffset.UtcNow));
    }


    [Fact]
    public void MoveNumberMustBePositive()
    {
        Assert.Throws<ArgumentOutOfRangeException>(
            () => new Move(
                Guid.NewGuid(),
                Guid.NewGuid(),
                Guid.NewGuid(),
                0,
                7,
                7,
                DateTimeOffset.UtcNow));
    }


    [Fact]
    public void ValidMove_IsCreated()
    {
        var gameId = Guid.NewGuid();
        var playerId = Guid.NewGuid();
        var createdAt = DateTimeOffset.UtcNow;

        var move = new Move(
            Guid.NewGuid(),
            gameId,
            playerId,
            1,
            7,
            7,
            createdAt);

        Assert.Equal(gameId, move.GameId);
        Assert.Equal(playerId, move.PlayerUserId);
        Assert.Equal(1, move.MoveNumber);
        Assert.Equal(7, move.Row);
        Assert.Equal(7, move.Column);
        Assert.Equal(createdAt, move.CreatedAt);
    }
}
