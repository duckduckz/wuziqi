using System.Security.Cryptography;

namespace CloudBoardArena.Domain.Games;

public static class AiMoveSelector
{
    private static readonly (int Row, int Column)[] Directions =
    [
        (1, 0),
        (0, 1),
        (1, 1),
        (1, -1)
    ];

    public static (int Row, int Column) ChooseMove(
        int[,] board,
        AiDifficulty difficulty)
    {
        var empty = GetEmptyCells(board);

        if (empty.Count == 0)
        {
            throw new InvalidOperationException(
                "No legal moves remain.");
        }

        if (difficulty == AiDifficulty.Beginner)
        {
            return empty[
                RandomNumberGenerator.GetInt32(empty.Count)];
        }

        // 1 = human, 2 = AI.
        // Always take an immediate winning move.
        foreach (var cell in empty)
        {
            if (WinsImmediately(board, cell, 2))
                return cell;
        }

        // Block a human move that would immediately win.
        foreach (var cell in empty)
        {
            if (WinsImmediately(board, cell, 1))
                return cell;
        }

        return empty
            .OrderByDescending(cell =>
                Evaluate(board, cell, 2)
                + (difficulty == AiDifficulty.Advanced
                    ? Evaluate(board, cell, 1)
                    : Evaluate(board, cell, 1) / 2))
            .ThenBy(cell =>
                Math.Abs(cell.Row - 7)
                + Math.Abs(cell.Column - 7))
            .First();
    }

    private static List<(int Row, int Column)>
        GetEmptyCells(int[,] board)
    {
        var empty = new List<(int, int)>();

        for (var row = 0; row < Game.BoardSize; row++)
        {
            for (var column = 0;
                 column < Game.BoardSize;
                 column++)
            {
                if (board[row, column] == 0)
                    empty.Add((row, column));
            }
        }

        return empty;
    }

    private static bool WinsImmediately(
        int[,] board,
        (int Row, int Column) cell,
        int side)
    {
        board[cell.Row, cell.Column] = side;

        var wins = HasFive(
            board,
            cell.Row,
            cell.Column,
            side);

        board[cell.Row, cell.Column] = 0;

        return wins;
    }

    public static bool HasFive(
        int[,] board,
        int row,
        int column,
        int side)
    {
        foreach (var (dr, dc) in Directions)
        {
            var count = 1;

            count += CountLine(
                board, row, column, dr, dc, side);

            count += CountLine(
                board, row, column, -dr, -dc, side);

            if (count >= 5)
                return true;
        }

        return false;
    }

    private static int CountLine(
        int[,] board,
        int row,
        int column,
        int dr,
        int dc,
        int side)
    {
        var count = 0;

        row += dr;
        column += dc;

        while (row >= 0 && row < Game.BoardSize
            && column >= 0 && column < Game.BoardSize
            && board[row, column] == side)
        {
            count++;
            row += dr;
            column += dc;
        }

        return count;
    }

    private static int Evaluate(
        int[,] board,
        (int Row, int Column) cell,
        int side)
    {
        var score = 0;

        foreach (var (dr, dc) in Directions)
        {
            var count = 1;

            count += CountLine(
                board, cell.Row, cell.Column,
                dr, dc, side);

            count += CountLine(
                board, cell.Row, cell.Column,
                -dr, -dc, side);

            // Simple heuristic for line-building.
            score += count switch
            {
                >= 5 => 100_000,
                4 => 10_000,
                3 => 1_000,
                2 => 100,
                _ => 1
            };
        }

        return score;
    }
}