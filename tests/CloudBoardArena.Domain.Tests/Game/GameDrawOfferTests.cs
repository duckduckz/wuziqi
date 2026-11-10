namespace CloudBoardArena.Domain.Tests.Games;

public sealed class GameDrawOfferTests
{
    // test 1: offering a draw stores the offering player and time
    [Fact]
    public void OfferDraw_CreatesPendingOffer()
    {
        var (game, aliceId, _, startedAt) = CreateGame();
        var now = startedAt.AddMinutes(1);

        game.OfferDraw(aliceId, now);

        Assert.Equal(
            aliceId,
            game.PendingDrawOfferedByUserId);

        Assert.Equal(
            now,
            game.PendingDrawOfferedAt);

        Assert.Equal(
            GameStatus.Active,
            game.Status);
    }

    // test 2: a second offer is rejected while one is pending
    [Fact]
    public void SecondDrawOffer_Throws()
    {
        var (game, aliceId, bobId, startedAt) = CreateGame();

        game.OfferDraw(
            aliceId,
            startedAt.AddMinutes(1));

        Assert.Throws<InvalidOperationException>(() =>
            game.OfferDraw(
                bobId,
                startedAt.AddMinutes(2)));

        // The original offer must remain unchanged.
        Assert.Equal(
            aliceId,
            game.PendingDrawOfferedByUserId);
    }

    // test 3: outsiders cannot offer a draw
    [Fact]
    public void NonPlayer_CannotOfferDraw()
    {
        var (game, _, _, startedAt) = CreateGame();
        var outsiderId = Guid.NewGuid();

        Assert.Throws<InvalidOperationException>(() =>
            game.OfferDraw(
                outsiderId,
                startedAt.AddMinutes(1)));

        Assert.Null(game.PendingDrawOfferedByUserId);
    }

    // test 4: the player who offered cannot accept
    [Fact]
    public void OfferingPlayer_CannotAcceptOwnOffer()
    {
        var (game, aliceId, _, startedAt) = CreateGame();

        game.OfferDraw(
            aliceId,
            startedAt.AddMinutes(1));

        Assert.Throws<InvalidOperationException>(() =>
            game.AcceptDraw(
                aliceId,
                startedAt.AddMinutes(2)));

        Assert.Equal(
            GameStatus.Active,
            game.Status);

        Assert.Equal(
            aliceId,
            game.PendingDrawOfferedByUserId);
    }

    // test 5: declining clears the offer without ending the game
    [Fact]
    public void OpponentDeclines_GameRemainsActive()
    {
        var (game, aliceId, bobId, startedAt) = CreateGame();

        game.OfferDraw(
            aliceId,
            startedAt.AddMinutes(1));

        game.DeclineDraw(bobId);

        Assert.Equal(
            GameStatus.Active,
            game.Status);

        Assert.Null(game.PendingDrawOfferedByUserId);
        Assert.Null(game.PendingDrawOfferedAt);
        Assert.Null(game.Result);
        Assert.Null(game.FinishedAt);
    }

    // test 6: the offering player can cancel the offer
    [Fact]
    public void OfferingPlayerCancels_ClearsOffer()
    {
        var (game, aliceId, _, startedAt) = CreateGame();

        game.OfferDraw(
            aliceId,
            startedAt.AddMinutes(1));

        game.CancelDraw(aliceId);

        Assert.Null(game.PendingDrawOfferedByUserId);
        Assert.Null(game.PendingDrawOfferedAt);

        Assert.Equal(
            GameStatus.Active,
            game.Status);
    }

    // test 7: accepting the offer finishes the game as a draw
    [Fact]
    public void OpponentAccepts_FinishesGameAsDraw()
    {
        var (game, aliceId, bobId, startedAt) = CreateGame();

        var offeredAt = startedAt.AddMinutes(1);
        var acceptedAt = startedAt.AddMinutes(2);

        game.OfferDraw(aliceId, offeredAt);
        game.AcceptDraw(bobId, acceptedAt);

        Assert.Equal(
            GameStatus.Finished,
            game.Status);

        Assert.Equal(
            GameResult.Draw,
            game.Result);

        Assert.Null(game.WinnerUserId);
        Assert.Null(game.CurrentTurnUserId);

        Assert.Equal(
            acceptedAt,
            game.FinishedAt);

        // Completed games must not retain pending offers.
        Assert.Null(game.PendingDrawOfferedByUserId);
        Assert.Null(game.PendingDrawOfferedAt);

        // The game cannot be finished twice.
        Assert.Throws<InvalidOperationException>(() =>
            game.Finish(
                GameResult.Draw,
                null,
                acceptedAt.AddMinutes(1)));
    }

    // test 8: normal game completion clears any pending offer
    [Fact]
    public void GameFinishesNormally_ClearsPendingOffer()
    {
        var (game, aliceId, _, startedAt) = CreateGame();

        game.OfferDraw(
            aliceId,
            startedAt.AddMinutes(1));

        // alice wins instead of settling the game as a draw.
        game.Finish(
            GameResult.BlackWin,
            aliceId,
            startedAt.AddMinutes(2));

        Assert.Equal(
            GameStatus.Finished,
            game.Status);

        Assert.Equal(
            GameResult.BlackWin,
            game.Result);

        Assert.Null(game.PendingDrawOfferedByUserId);
        Assert.Null(game.PendingDrawOfferedAt);

        // finished game cannot receive another offer.
        Assert.Throws<InvalidOperationException>(() =>
            game.OfferDraw(
                aliceId,
                startedAt.AddMinutes(3)));
    }

    // create a new independent game for each test
    private static (
        Game Game,
        Guid AliceId,
        Guid BobId,
        DateTimeOffset StartedAt) CreateGame()
    {
        var aliceId = Guid.NewGuid();
        var bobId = Guid.NewGuid();
        var startedAt = DateTimeOffset.UtcNow;

        var game = new Game(
            Guid.NewGuid(),
            Guid.NewGuid(),
            aliceId,
            bobId,
            startedAt);

        return (game, aliceId, bobId, startedAt);
    }
}