namespace CloudBoardArena.Domain.Games;

public static class WinnerDetector
{
    private static readonly (int Row, int Column)[] Directions =
    [
        (0, 1),
        (1, 0),
        (1, 1),
        (1, -1)
    ];


    public static bool HasFiveInRow(
        IReadOnlyCollection<Move> moves,
        Guid playerId,
        int row,
        int column)
    {
        ArgumentNullException.ThrowIfNull(moves);

        if (playerId == Guid.Empty)
        {
            throw new ArgumentException(
                "Player id cannot be empty.",
                nameof(playerId));
        }

        ValidateCoordinate(row, nameof(row));
        ValidateCoordinate(column, nameof(column));

        var playerPositions = moves
            .Where(move => move.PlayerUserId == playerId)
            .Select(move => (move.Row, move.Column))
            .ToHashSet();

        if (!playerPositions.Contains((row, column)))
        {
            return false;
        }

        foreach (var direction in Directions)
        {
            var count = 1;

            count += CountDirection(
                playerPositions,
                row,
                column,
                direction.Row,
                direction.Column);

            count += CountDirection(
                playerPositions,
                row,
                column,
                -direction.Row,
                -direction.Column);

            if (count >= 5)
            {
                return true;
            }
        }

        return false;
    }


    private static int CountDirection(
        HashSet<(int Row, int Column)> positions,
        int startRow,
        int startColumn,
        int rowDirection,
        int columnDirection)
    {
        var count = 0;

        var row = startRow + rowDirection;
        var column = startColumn + columnDirection;

        while (
            IsInsideBoard(row, column)
            && positions.Contains((row, column)))
        {
            count++;

            row += rowDirection;
            column += columnDirection;
        }

        return count;
    }


    private static bool IsInsideBoard(
        int row,
        int column)
    {
        return row >= 0
            && row < Game.BoardSize
            && column >= 0
            && column < Game.BoardSize;
    }


    private static void ValidateCoordinate(
        int coordinate,
        string parameterName)
    {
        if (coordinate < 0 ||
            coordinate >= Game.BoardSize)
        {
            throw new ArgumentOutOfRangeException(
                parameterName,
                $"Coordinate must be between 0 and {Game.BoardSize - 1}.");
        }
    }
}
