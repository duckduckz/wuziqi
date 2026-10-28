using CloudBoardArena.Domain.Games;

namespace CloudBoardArena.Domain.Tests.Games;

public sealed class WinnerDetectorTests
{
    [Fact]
    public void ReturnsTrue_ForHorizontalFive()
    {
        var playerId = Guid.NewGuid();
        var gameId = Guid.NewGuid();

        var moves = new[]
        {
            CreateMove(gameId, playerId, 1, 7, 3),
            CreateMove(gameId, playerId, 2, 7, 4),
            CreateMove(gameId, playerId, 3, 7, 5),
            CreateMove(gameId, playerId, 4, 7, 6),
            CreateMove(gameId, playerId, 5, 7, 7)
        };

        var result = WinnerDetector.HasFiveInRow(
            moves,
            playerId,
            7,
            7);

        Assert.True(result);
    }


    [Fact]
    public void ReturnsTrue_ForVerticalFive()
    {
        var playerId = Guid.NewGuid();
        var gameId = Guid.NewGuid();

        var moves = new[]
        {
            CreateMove(gameId, playerId, 1, 3, 7),
            CreateMove(gameId, playerId, 2, 4, 7),
            CreateMove(gameId, playerId, 3, 5, 7),
            CreateMove(gameId, playerId, 4, 6, 7),
            CreateMove(gameId, playerId, 5, 7, 7)
        };

        Assert.True(
            WinnerDetector.HasFiveInRow(
                moves,
                playerId,
                7,
                7));
    }


    [Fact]
    public void ReturnsTrue_ForDescendingDiagonalFive()
    {
        var playerId = Guid.NewGuid();
        var gameId = Guid.NewGuid();

        var moves = new[]
        {
            CreateMove(gameId, playerId, 1, 3, 3),
            CreateMove(gameId, playerId, 2, 4, 4),
            CreateMove(gameId, playerId, 3, 5, 5),
            CreateMove(gameId, playerId, 4, 6, 6),
            CreateMove(gameId, playerId, 5, 7, 7)
        };

        Assert.True(
            WinnerDetector.HasFiveInRow(
                moves,
                playerId,
                7,
                7));
    }


    [Fact]
    public void ReturnsTrue_ForAscendingDiagonalFive()
    {
        var playerId = Guid.NewGuid();
        var gameId = Guid.NewGuid();

        var moves = new[]
        {
            CreateMove(gameId, playerId, 1, 7, 3),
            CreateMove(gameId, playerId, 2, 6, 4),
            CreateMove(gameId, playerId, 3, 5, 5),
            CreateMove(gameId, playerId, 4, 4, 6),
            CreateMove(gameId, playerId, 5, 3, 7)
        };

        Assert.True(
            WinnerDetector.HasFiveInRow(
                moves,
                playerId,
                3,
                7));
    }


    [Fact]
    public void ReturnsFalse_ForFourStones()
    {
        var playerId = Guid.NewGuid();
        var gameId = Guid.NewGuid();

        var moves = new[]
        {
            CreateMove(gameId, playerId, 1, 7, 3),
            CreateMove(gameId, playerId, 2, 7, 4),
            CreateMove(gameId, playerId, 3, 7, 5),
            CreateMove(gameId, playerId, 4, 7, 6)
        };

        Assert.False(
            WinnerDetector.HasFiveInRow(
                moves,
                playerId,
                7,
                6));
    }


    [Fact]
    public void ReturnsFalse_ForSeparatedStones()
    {
        var playerId = Guid.NewGuid();
        var gameId = Guid.NewGuid();

        var moves = new[]
        {
            CreateMove(gameId, playerId, 1, 7, 1),
            CreateMove(gameId, playerId, 2, 7, 2),
            CreateMove(gameId, playerId, 3, 7, 4),
            CreateMove(gameId, playerId, 4, 7, 5),
            CreateMove(gameId, playerId, 5, 7, 6)
        };

        Assert.False(
            WinnerDetector.HasFiveInRow(
                moves,
                playerId,
                7,
                6));
    }


    private static Move CreateMove(
        Guid gameId,
        Guid playerId,
        int moveNumber,
        int row,
        int column)
    {
        return new Move(
            Guid.NewGuid(),
            gameId,
            playerId,
            moveNumber,
            row,
            column,
            DateTimeOffset.UtcNow);
    }
}
