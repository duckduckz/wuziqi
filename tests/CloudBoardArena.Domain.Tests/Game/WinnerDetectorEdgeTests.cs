using CloudBoardArena.Domain.Games;

namespace CloudBoardArena.Domain.Tests.Games;

public sealed class WinnerDetectorEdgeTests
{
    [Fact]
    public void LastStoneCompletesGapBetweenTwoPairs()
    {
        var gameId = Guid.NewGuid();
        var playerId = Guid.NewGuid();

        var moves = new[]
        {
            CreateMove(gameId, playerId, 1, 7, 3),
            CreateMove(gameId, playerId, 2, 7, 4),
            CreateMove(gameId, playerId, 3, 7, 6),
            CreateMove(gameId, playerId, 4, 7, 7),

            // This final stone connects both groups.
            CreateMove(gameId, playerId, 5, 7, 5)
        };

        var result = WinnerDetector.HasFiveInRow(
            moves,
            playerId,
            7,
            5);

        Assert.True(result);
    }

    [Fact]
    public void SixConsecutiveStonesAlsoCountsAsWin()
    {
        var gameId = Guid.NewGuid();
        var playerId = Guid.NewGuid();

        var moves = Enumerable
            .Range(2, 6)
            .Select((column, index) =>
                CreateMove(
                    gameId,
                    playerId,
                    index + 1,
                    7,
                    column))
            .ToArray();

        var result = WinnerDetector.HasFiveInRow(
            moves,
            playerId,
            7,
            7);

        Assert.True(result);
    }

    [Fact]
    public void OpponentStoneDoesNotCompleteFive()
    {
        var gameId = Guid.NewGuid();
        var blackPlayerId = Guid.NewGuid();
        var whitePlayerId = Guid.NewGuid();

        var moves = new[]
        {
            CreateMove(gameId, blackPlayerId, 1, 7, 3),
            CreateMove(gameId, blackPlayerId, 2, 7, 4),
            CreateMove(gameId, blackPlayerId, 3, 7, 5),
            CreateMove(gameId, blackPlayerId, 4, 7, 6),

            // The fifth stone belongs to White.
            CreateMove(gameId, whitePlayerId, 5, 7, 7)
        };

        var result = WinnerDetector.HasFiveInRow(
            moves,
            blackPlayerId,
            7,
            6);

        Assert.False(result);
    }

    [Fact]
    public void DiagonalWinAtBoardEdge_IsDetected()
    {
        var gameId = Guid.NewGuid();
        var playerId = Guid.NewGuid();

        var moves = new[]
        {
            CreateMove(gameId, playerId, 1, 4, 10),
            CreateMove(gameId, playerId, 2, 3, 11),
            CreateMove(gameId, playerId, 3, 2, 12),
            CreateMove(gameId, playerId, 4, 1, 13),
            CreateMove(gameId, playerId, 5, 0, 14)
        };

        Assert.True(
            WinnerDetector.HasFiveInRow(
                moves,
                playerId,
                0,
                14));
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
