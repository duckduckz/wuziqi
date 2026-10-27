namespace CloudBoardArena.Domain.Player;

public sealed class PlayerStats
{
    public Guid UserId { get; private set; }
    public int GamesPlayed { get; private set;}
    public int Wins { get; private set; }
    public int Losses { get; private set; }
    public int Draws { get; private set; }
    public DateTimeOffset UpdatedAt { get; private set; }

    private PlayerStats()
    {
        
    }

    public PlayerStats(Guid userId, DateTimeOffset createdAt)
    {
        if (userId == Guid.Empty)
        {
            throw new ArgumentException(
                "user id cannot be empty",
                nameof(userId)
            );
        }
        UserId = userId;
        GamesPlayed = 0;
        Wins = 0;
        Losses = 0;
        Draws = 0;

        UpdatedAt = createdAt;
    }

    public void RecordWin(DateTimeOffset now)
    {
        Wins++;
        GamesPlayed++;
        UpdatedAt = now;
    }

    public void RecordLoss(DateTimeOffset now)
    {
        Losses++;
        GamesPlayed++;
        UpdatedAt = now;
    }

    public void RecordDraw(DateTimeOffset now)
    {
        Draws++;
        GamesPlayed++;
        UpdatedAt = now;
    }

    public double GetWinRate()
    {
        if(GamesPlayed == 0)
        {
            return 0;
        }
        return (double)Wins /GamesPlayed;
    }
}