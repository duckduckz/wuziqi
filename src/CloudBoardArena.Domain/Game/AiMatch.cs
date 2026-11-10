namespace CloudBoardArena.Domain.Games;

public sealed class AiMatch
{
    public Guid Id { get; private set; }
    public Guid UserId { get; private set; }

    public AiDifficulty Difficulty { get; private set; }

    public GameStatus Status { get; private set; }
        = GameStatus.Active;

    public AiMatchResult? Result { get; private set; }

    public int LastMoveNumber { get; private set; }

    public DateTimeOffset StartedAt { get; private set; }

    public DateTimeOffset? FinishedAt { get; private set; }

    private AiMatch()
    {
    }

    public AiMatch(
        Guid id,
        Guid userId,
        AiDifficulty difficulty,
        DateTimeOffset startedAt)
    {
        if (id == Guid.Empty || userId == Guid.Empty)
        {
            throw new ArgumentException(
                "AI match identifiers cannot be empty.");
        }

        if (!Enum.IsDefined(difficulty))
        {
            throw new ArgumentOutOfRangeException(
                nameof(difficulty));
        }

        Id = id;
        UserId = userId;
        Difficulty = difficulty;
        StartedAt = startedAt;
        Status = GameStatus.Active;
    }

    public int RegisterMove()
    {
        if (Status != GameStatus.Active)
        {
            throw new InvalidOperationException(
                "AI match has already finished.");
        }

        if (LastMoveNumber >= Game.BoardCellCount)
        {
            throw new InvalidOperationException(
                "AI match board is full.");
        }

        return ++LastMoveNumber;
    }

    public void Finish(
        AiMatchResult result,
        DateTimeOffset now)
    {
        if (Status != GameStatus.Active)
        {
            throw new InvalidOperationException(
                "AI match is already finished.");
        }

        if (now < StartedAt)
        {
            throw new ArgumentOutOfRangeException(
                nameof(now));
        }

        Status = GameStatus.Finished;
        Result = result;
        FinishedAt = now;
    }
}