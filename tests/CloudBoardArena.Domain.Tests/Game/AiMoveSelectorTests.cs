namespace CloudBoardArena.Domain.Tests.Games;

public sealed class AiMoveSelectorTests
{
    [Fact]
    public void Intermediate_UsesCenterOnEmptyBoard()
    {
        var board = new int[15, 15];

        var move = AiMoveSelector.ChooseMove(
            board,
            AiDifficulty.Intermediate);

        Assert.Equal(7, move.Row);
        Assert.Equal(7, move.Column);
    }

    [Theory]
    [InlineData(AiDifficulty.Intermediate)]
    [InlineData(AiDifficulty.Advanced)]
    public void AI_TakesImmediateWinningMove(
        AiDifficulty difficulty)
    {
        var board = new int[15, 15];

        // Bot has four in a row.
        for (var column = 3; column <= 6; column++)
        {
            board[7, column] = 2;
        }

        // Block one end so there is only one
        // immediate winning position.
        board[7, 2] = 1;

        var move = AiMoveSelector.ChooseMove(
            board,
            difficulty);

        Assert.Equal(7, move.Row);
        Assert.Equal(7, move.Column);
    }

    [Theory]
    [InlineData(AiDifficulty.Intermediate)]
    [InlineData(AiDifficulty.Advanced)]
    public void AI_BlocksHumanImmediateWin(
        AiDifficulty difficulty)
    {
        var board = new int[15, 15];

        // Human has four consecutive stones.
        for (var column = 3; column <= 6; column++)
        {
            board[7, column] = 1;
        }

        // Bot occupies one end.
        board[7, 2] = 2;

        var move = AiMoveSelector.ChooseMove(
            board,
            difficulty);

        Assert.Equal(7, move.Row);
        Assert.Equal(7, move.Column);
    }

    [Fact]
    public void Beginner_AlwaysChoosesAnEmptyCell()
    {
        var board = new int[15, 15];

        // Fill all cells except one.
        for (var row = 0; row < 15; row++)
        {
            for (var column = 0; column < 15; column++)
            {
                board[row, column] = 1;
            }
        }

        board[7, 7] = 0;

        var move = AiMoveSelector.ChooseMove(
            board,
            AiDifficulty.Beginner);

        Assert.Equal(7, move.Row);
        Assert.Equal(7, move.Column);
    }

    [Fact]
    public void FullBoard_Throws()
    {
        var board = new int[15, 15];

        for (var row = 0; row < 15; row++)
        {
            for (var column = 0; column < 15; column++)
            {
                board[row, column] = 1;
            }
        }

        Assert.Throws<InvalidOperationException>(() =>
            AiMoveSelector.ChooseMove(
                board,
                AiDifficulty.Intermediate));
    }
}