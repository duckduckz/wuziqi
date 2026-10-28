using System.ComponentModel.Design;

namespace CloudBoardArena.Domain.Games;

public sealed class Move
{
    public const int MinimumCoordinate = 0;
    public const int MaximumCoordinate = 14;
    public Guid Id { get; private set; }
    public Guid GameId { get; private set; }
    public Guid PlayerUserId { get; private set; }
    public int MoveNumber { get; private set; }
    public int Row { get; private set; }
    public int Column { get; private set; }
    public DateTimeOffset CreatedAt { get; private set; }
    private Move()
    {
    }

    public Move(
        Guid id,
        Guid gameId,
        Guid playerUserId,
        int moveNumber,
        int row,
        int column,
        DateTimeOffset createdAt
    )
    {
        if (id == Guid.Empty)
        {
            throw new ArgumentException(
                "move id cannot be empty",
                nameof(id)
            );
        }

        if (gameId == Guid.Empty)
        {
            throw new ArgumentException(
                "game id cannot be empty",
                nameof(gameId)
            );
        }

        if (playerUserId == Guid.Empty)
        {
            throw new ArgumentException(
                "player user id cannot be emoty",
                nameof(playerUserId));

        }

        if (moveNumber <= 0)
        {
            throw new ArgumentOutOfRangeException(
                nameof(moveNumber),
                "move number must be greater than 0"
            );
        }

        ValidateCoordinate(row, nameof(row));
        ValidateCoordinate(column, nameof(column));

        Id = id;
        GameId = gameId;
        PlayerUserId = playerUserId;
        MoveNumber = moveNumber;
        Row = row;
        Column = column;
        CreatedAt = createdAt;
    }

    private static void ValidateCoordinate(
        int coordinate,
        string parameterName
    )
    {
        if (coordinate < MinimumCoordinate || coordinate > MaximumCoordinate)
        {
            throw new ArgumentOutOfRangeException(
                parameterName,
                $"board coordinate must be between {MinimumCoordinate} and {MaximumCoordinate}"
            );
        }
    }
}
