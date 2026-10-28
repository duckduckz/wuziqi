using CloudBoardArena.Domain.Games;

namespace CloudBoardArena.Domain.Tests.Games;

public sealed class EloCalculatorTests
{
    [Fact]
    public void WinnerGainsRating()
    {
        var result = EloCalculator.Calculate(
            1200,
            1200,
            EloOutcome.PlayerAWin);

        Assert.True(
            result.PlayerADelta > 0);

        Assert.True(
            result.PlayerANewRating > result.PlayerAOldRating);
    }


    [Fact]
    public void LoserLosesRating()
    {
        var result = EloCalculator.Calculate(
            1200,
            1200,
            EloOutcome.PlayerAWin);

        Assert.True(
            result.PlayerBDelta < 0);

        Assert.True(
            result.PlayerBNewRating < result.PlayerBOldRating);
    }


    [Fact]
    public void UnderdogGetsLargerReward()
    {
        var underdogWin = EloCalculator.Calculate(
            1200,
            1600,
            EloOutcome.PlayerAWin);

        var favouriteWin = EloCalculator.Calculate(
            1600,
            1200,
            EloOutcome.PlayerAWin);

        Assert.True(
            underdogWin.PlayerADelta >
            favouriteWin.PlayerADelta);
    }


    [Fact]
    public void FavouriteGetsSmallerReward()
    {
        var result = EloCalculator.Calculate(
            1600,
            1200,
            EloOutcome.PlayerAWin);

        Assert.True(
            result.PlayerADelta > 0);

        Assert.True(
            result.PlayerADelta < 16);
    }


    [Fact]
    public void DrawAdjustsRatings()
    {
        var result = EloCalculator.Calculate(
            1600,
            1200,
            EloOutcome.Draw);

        Assert.True(
            result.PlayerADelta < 0);

        Assert.True(
            result.PlayerBDelta > 0);
    }


    [Fact]
    public void EqualRatingsDraw_DoesNotChangeRatings()
    {
        var result = EloCalculator.Calculate(
            1200,
            1200,
            EloOutcome.Draw);

        Assert.Equal(
            0,
            result.PlayerADelta);

        Assert.Equal(
            0,
            result.PlayerBDelta);

        Assert.Equal(
            1200,
            result.PlayerANewRating);

        Assert.Equal(
            1200,
            result.PlayerBNewRating);
    }


    [Fact]
    public void RatingChanges_AreZeroSum()
    {
        var result = EloCalculator.Calculate(
            1300,
            1100,
            EloOutcome.PlayerBWin);

        Assert.Equal(
            0,
            result.PlayerADelta +
            result.PlayerBDelta);
    }
}
