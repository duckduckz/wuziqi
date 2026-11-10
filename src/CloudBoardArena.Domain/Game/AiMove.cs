namespace CloudBoardArena.Domain.Games;

public sealed class AiMove
{
    public Guid Id { get; private set; }
    public Guid AiMatchId { get; private set; }

    public bool IsBot { get; private set; }

    public int MoveNumber { get; private set; }
    public int Row { get; private set; }
    public int Column { get; private set; }

    public DateTimeOffset CreatedAt { get; private set; }

    private AiMove()
    {
    }

    public AiMove(
        Guid id,
        Guid aiMatchId,
        bool isBot,
        int moveNumber,
        int row,
        int column,
        DateTimeOffset createdAt)
    {
        if (id == Guid.Empty || aiMatchId == Guid.Empty)
        {
            throw new ArgumentException(
                "AI move identifiers cannot be empty.");
        }

        if (moveNumber < 1)
        {
            throw new ArgumentOutOfRangeException(
                nameof(moveNumber));
        }

        if (row < 0 || row >= Game.BoardSize
            || column < 0 || column >= Game.BoardSize)
        {
            throw new ArgumentOutOfRangeException(
                "AI move coordinates are invalid.");
        }

        Id = id;
        AiMatchId = aiMatchId;
        IsBot = isBot;
        MoveNumber = moveNumber;
        Row = row;
        Column = column;
        CreatedAt = createdAt;
    }
}