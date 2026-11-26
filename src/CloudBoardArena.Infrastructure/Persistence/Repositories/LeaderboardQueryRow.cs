namespace CloudBoardArena.Infrastructure.Persistence.Repositories;

internal sealed class LeaderboardQueryRow
{
    public int? Position { get; set; }

    public Guid? UserId { get; set; }

    public string? Username { get; set; }

    public string? DisplayName { get; set; }

    public string? AvatarUrl { get; set; }

    public int? Rating { get; set; }

    public int? GamesPlayed { get; set; }

    public int? Wins { get; set; }

    public int? Losses { get; set; }

    public int? Draws { get; set; }

    public int? RatingChange { get; set; }

    public long TotalCount { get; set; }
}