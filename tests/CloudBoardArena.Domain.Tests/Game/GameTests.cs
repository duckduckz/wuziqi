using CloudBoardArena.Domain.Games;

namespace CloudBoardArena.Domain.Tests.Games;

public sealed class GameTests
{
    [Fact]
    public void NewGame_StartsActiveWithBlackTurn()
    {
        var blackPlayerId = Guid.NewGuid();

        var game = CreateGame(
            blackPlayerId: blackPlayerId);

        Assert.Equal(
            GameStatus.Active,
            game.Status);

        Assert.Equal(
            blackPlayerId,
            game.CurrentTurnUserId);

        Assert.Equal(
            0,
            game.LastMoveNumber);

        Assert.Null(game.Result);
        Assert.Null(game.WinnerUserId);
        Assert.Null(game.FinishedAt);
    }


    [Fact]
    public void IsPlayer_ReturnsTrueForBothPlayers()
    {
        var blackPlayerId = Guid.NewGuid();
        var whitePlayerId = Guid.NewGuid();

        var game = CreateGame(
            blackPlayerId: blackPlayerId,
            whitePlayerId: whitePlayerId);

        Assert.True(
            game.IsPlayer(blackPlayerId));

        Assert.True(
            game.IsPlayer(whitePlayerId));
    }


    [Fact]
    public void IsPlayer_ReturnsFalseForOtherUser()
    {
        var game = CreateGame();

        Assert.False(
            game.IsPlayer(Guid.NewGuid()));
    }


    [Fact]
    public void RegisterMove_IncrementsMoveNumber()
    {
        var blackPlayerId = Guid.NewGuid();

        var game = CreateGame(
            blackPlayerId: blackPlayerId);

        var moveNumber =
            game.RegisterMove(blackPlayerId);

        Assert.Equal(
            1,
            moveNumber);

        Assert.Equal(
            1,
            game.LastMoveNumber);
    }


    [Fact]
    public void RegisterMove_NonCurrentPlayerThrows()
    {
        var whitePlayerId = Guid.NewGuid();

        var game = CreateGame(
            whitePlayerId: whitePlayerId);

        Assert.Throws<InvalidOperationException>(() =>
        {
            game.RegisterMove(whitePlayerId);
        });
    }


    [Fact]
    public void AdvanceTurn_ChangesBlackToWhite()
    {
        var blackPlayerId = Guid.NewGuid();
        var whitePlayerId = Guid.NewGuid();

        var game = CreateGame(
            blackPlayerId: blackPlayerId,
            whitePlayerId: whitePlayerId);

        game.AdvanceTurn();

        Assert.Equal(
            whitePlayerId,
            game.CurrentTurnUserId);
    }


    [Fact]
    public void AdvanceTurn_ChangesWhiteToBlack()
    {
        var blackPlayerId = Guid.NewGuid();
        var whitePlayerId = Guid.NewGuid();

        var game = CreateGame(
            blackPlayerId: blackPlayerId,
            whitePlayerId: whitePlayerId);

        game.AdvanceTurn();
        game.AdvanceTurn();

        Assert.Equal(
            blackPlayerId,
            game.CurrentTurnUserId);
    }


    [Fact]
    public void BlackWin_FinishesGame()
    {
        var blackPlayerId = Guid.NewGuid();
        var startedAt = DateTimeOffset.UtcNow;

        var game = CreateGame(
            blackPlayerId: blackPlayerId,
            startedAt: startedAt);

        var finishedAt =
            startedAt.AddMinutes(10);

        game.Finish(
            GameResult.BlackWin,
            blackPlayerId,
            finishedAt);

        Assert.Equal(
            GameStatus.Finished,
            game.Status);

        Assert.Equal(
            GameResult.BlackWin,
            game.Result);

        Assert.Equal(
            blackPlayerId,
            game.WinnerUserId);

        Assert.Equal(
            finishedAt,
            game.FinishedAt);

        Assert.Null(
            game.CurrentTurnUserId);
    }


    [Fact]
    public void Draw_HasNoWinner()
    {
        var startedAt = DateTimeOffset.UtcNow;

        var game = CreateGame(
            startedAt: startedAt);

        game.Finish(
            GameResult.Draw,
            null,
            startedAt.AddMinutes(1));

        Assert.Equal(
            GameStatus.Finished,
            game.Status);

        Assert.Equal(
            GameResult.Draw,
            game.Result);

        Assert.Null(
            game.WinnerUserId);

        Assert.Null(
            game.CurrentTurnUserId);
    }


    [Fact]
    public void BlackWin_WithWhiteWinner_Throws()
    {
        var whitePlayerId = Guid.NewGuid();
        var startedAt = DateTimeOffset.UtcNow;

        var game = CreateGame(
            whitePlayerId: whitePlayerId,
            startedAt: startedAt);

        Assert.Throws<InvalidOperationException>(() =>
        {
            game.Finish(
                GameResult.BlackWin,
                whitePlayerId,
                startedAt.AddMinutes(1));
        });
    }


    [Fact]
    public void FinishedGame_CannotFinishAgain()
    {
        var startedAt = DateTimeOffset.UtcNow;

        var game = CreateGame(
            startedAt: startedAt);

        game.Finish(
            GameResult.Draw,
            null,
            startedAt.AddMinutes(1));

        Assert.Throws<InvalidOperationException>(() =>
        {
            game.Finish(
                GameResult.Draw,
                null,
                startedAt.AddMinutes(2));
        });
    }


    [Fact]
    public void BlackResigns_WhiteWinsByForfeit()
    {
        var blackPlayerId = Guid.NewGuid();
        var whitePlayerId = Guid.NewGuid();
        var startedAt = DateTimeOffset.UtcNow;

        var game = CreateGame(
            blackPlayerId: blackPlayerId,
            whitePlayerId: whitePlayerId,
            startedAt: startedAt);

        game.Resign(
            blackPlayerId,
            startedAt.AddMinutes(1));

        Assert.Equal(
            GameStatus.Finished,
            game.Status);

        Assert.Equal(
            GameResult.Forfeit,
            game.Result);

        Assert.Equal(
            whitePlayerId,
            game.WinnerUserId);

        Assert.Null(
            game.CurrentTurnUserId);
    }


    [Fact]
    public void WhiteResigns_BlackWinsByForfeit()
    {
        var blackPlayerId = Guid.NewGuid();
        var whitePlayerId = Guid.NewGuid();
        var startedAt = DateTimeOffset.UtcNow;

        var game = CreateGame(
            blackPlayerId: blackPlayerId,
            whitePlayerId: whitePlayerId,
            startedAt: startedAt);

        game.Resign(
            whitePlayerId,
            startedAt.AddMinutes(1));

        Assert.Equal(
            GameStatus.Finished,
            game.Status);

        Assert.Equal(
            GameResult.Forfeit,
            game.Result);

        Assert.Equal(
            blackPlayerId,
            game.WinnerUserId);

        Assert.Null(
            game.CurrentTurnUserId);
    }


    [Fact]
    public void NonPlayer_CannotResign()
    {
        var startedAt = DateTimeOffset.UtcNow;

        var game = CreateGame(
            startedAt: startedAt);

        Assert.Throws<InvalidOperationException>(() =>
        {
            game.Resign(
                Guid.NewGuid(),
                startedAt.AddMinutes(1));
        });
    }


    [Fact]
    public void FinishedGame_CannotRegisterMove()
    {
        var blackPlayerId = Guid.NewGuid();
        var startedAt = DateTimeOffset.UtcNow;

        var game = CreateGame(
            blackPlayerId: blackPlayerId,
            startedAt: startedAt);

        game.Finish(
            GameResult.Draw,
            null,
            startedAt.AddMinutes(1));

        Assert.Throws<InvalidOperationException>(() =>
        {
            game.RegisterMove(blackPlayerId);
        });
    }


    [Fact]
    public void FinishedGame_CannotAdvanceTurn()
    {
        var startedAt = DateTimeOffset.UtcNow;

        var game = CreateGame(
            startedAt: startedAt);

        game.Finish(
            GameResult.Draw,
            null,
            startedAt.AddMinutes(1));

        Assert.Throws<InvalidOperationException>(() =>
        {
            game.AdvanceTurn();
        });
    }


    [Fact]
    public void SameUser_CannotBeBlackAndWhitePlayer()
    {
        var playerId = Guid.NewGuid();

        Assert.Throws<InvalidOperationException>(() =>
        {
            _ = new Game(
                Guid.NewGuid(),
                Guid.NewGuid(),
                playerId,
                playerId,
                DateTimeOffset.UtcNow);
        });
    }


    private static Game CreateGame(
        Guid? blackPlayerId = null,
        Guid? whitePlayerId = null,
        DateTimeOffset? startedAt = null)
    {
        return new Game(
            Guid.NewGuid(),
            Guid.NewGuid(),
            blackPlayerId ?? Guid.NewGuid(),
            whitePlayerId ?? Guid.NewGuid(),
            startedAt ?? DateTimeOffset.UtcNow);
    }
}
