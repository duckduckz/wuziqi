namespace CloudBoardArena.Application.Authentication;

public static class AppRoles
{
    public const string Player = "Player";
    public const string Admin = "Admin";
    public static IReadOnlyCollection<string> All => [Player, Admin];
}
