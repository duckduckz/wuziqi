namespace CloudBoardArena.Domain.Games;

public static class EloCalculator
{
    public const int DefaultKFactor = 32;

    private const double RatingScale = 400.0;


    public static EloRatingChange Calculate(
        int playerARating,
        int playerBRating,
        EloOutcome outcome,
        int kFactor = DefaultKFactor)
    {
        if (kFactor <= 0)
        {
            throw new ArgumentOutOfRangeException(
                nameof(kFactor),
                "K-factor must be greater than zero.");
        }

        var expectedA = CalculateExpectedScore(
            playerARating,
            playerBRating);

        var actualA = outcome switch
        {
            EloOutcome.PlayerAWin => 1.0,
            EloOutcome.PlayerBWin => 0.0,
            EloOutcome.Draw => 0.5,

            _ => throw new ArgumentOutOfRangeException(
                nameof(outcome),
                outcome,
                "Unknown Elo outcome.")
        };

        var playerADelta = (int)Math.Round(
            kFactor * (actualA - expectedA),
            MidpointRounding.AwayFromZero);

        var playerBDelta = -playerADelta;

        var playerANewRating =
            playerARating + playerADelta;

        var playerBNewRating =
            playerBRating + playerBDelta;

        return new EloRatingChange(
            playerARating,
            playerANewRating,
            playerADelta,
            playerBRating,
            playerBNewRating,
            playerBDelta);
    }


    private static double CalculateExpectedScore(
        int playerARating,
        int playerBRating)
    {
        return 1.0 /
            (
                1.0 +
                Math.Pow(
                    10.0,
                    (playerBRating - playerARating)
                    / RatingScale)
            );
    }
}
