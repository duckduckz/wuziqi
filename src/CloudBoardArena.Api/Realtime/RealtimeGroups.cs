namespace CloudBoardArena.Api.Realtime;

public static class RealtimeGroups
{
    public const string Lobby = "lobby";

    public static string User(Guid userId)
        => $"user:{userId:N}";

    public static string Room(Guid roomId)
        => $"room:{roomId:N}";

    public static string Game(Guid gameId)
        => $"game:{gameId:N}";
}