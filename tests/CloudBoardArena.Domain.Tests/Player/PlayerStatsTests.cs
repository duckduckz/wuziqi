using CloudBoardArena.Domain.Player;

namespace CloudBoardArena.Domain.Tests.Player;

public sealed class PlayerStatsTests
{
    [Fact]
    public void NewPlayer_HasZeroStatistics()
    {
        var stats = new PlayerStats(
            Guid.NewGuid(),
            DateTimeOffset.UtcNow);


        Assert.Equal(0, stats.GamesPlayed);
        Assert.Equal(0, stats.Wins);
        Assert.Equal(0, stats.Losses);
        Assert.Equal(0, stats.Draws);
        Assert.Equal(0, stats.GetWinRate());
    }


    [Fact]
    public void WinAndLoss_UpdateStatisticsCorrectly()
    {
        var stats = new PlayerStats(
            Guid.NewGuid(),
            DateTimeOffset.UtcNow);


        stats.RecordWin(DateTimeOffset.UtcNow);
        stats.RecordLoss(DateTimeOffset.UtcNow);


        Assert.Equal(2, stats.GamesPlayed);
        Assert.Equal(1, stats.Wins);
        Assert.Equal(1, stats.Losses);
        Assert.Equal(0, stats.Draws);
        Assert.Equal(0.5, stats.GetWinRate());
    }
}
