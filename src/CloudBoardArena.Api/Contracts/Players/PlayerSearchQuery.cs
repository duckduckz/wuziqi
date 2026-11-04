namespace CloudBoardArena.Api.Contracts.Players;

public sealed class PlayerSearchQuery : PageQuery
{
    public string Q { get; set; } = string.Empty;
}
