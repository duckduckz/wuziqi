namespace CloudBoardArena.Application.Authentication;

public static class AppRoles
{
    public const string Player = "Player";
    public const string Admin = "Admin";
    public const string Guest = "Guest";
    public static IReadOnlyCollection<string> All => [Player, Admin, Guest];
}
