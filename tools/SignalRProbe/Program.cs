using System.Text.Json;
using Microsoft.AspNetCore.SignalR.Client;

var hubName = args.Length > 0
    ? args[0].ToLowerInvariant()
    : "lobby";

var validHubs = new[]
{
    "lobby",
    "game",
    "user",
    "presence"
};

if (!validHubs.Contains(hubName))
{
    Console.WriteLine(
        "Use: lobby, game, user or presence");
    return;
}

Console.Write("Paste access token: ");

var token = Console.ReadLine()?.Trim();

if (string.IsNullOrWhiteSpace(token))
{
    Console.WriteLine("JWT is required.");
    return;
}

var url =
    $"https://localhost:7157/hubs/{hubName}";

await using var connection =
    new HubConnectionBuilder()
        .WithUrl(
            url,
            options =>
            {
                options.AccessTokenProvider =
                    () => Task.FromResult<string?>(token);
            })
        .WithAutomaticReconnect()
        .Build();

// Register event listeners.
string[] events =
[
    "RoomCreated",
    "RoomUpdated",
    "RoomClosed",
    "PlayerJoined",
    "PlayerLeft",
    "GameStarted",
    "MovePlaced",
    "TurnChanged",
    "GameEnded",
    "LobbyMessageReceived",
    "GameMessageReceived",
    "PrivateMessageReceived",
    "NotificationReceived",
    "UnreadCountsChanged",
    "FriendRequestReceived",
    "FriendRequestAccepted",
    "FriendListUpdated",
    "GameInviteReceived",
    "GameInviteAccepted",
    "PresenceChanged",
    "PlayerDisconnected",
    "PlayerReconnected",
    "SpectatorJoined",
    "SpectatorLeft"
];

foreach (var eventName in events)
{
    connection.On<JsonElement>(
        eventName,
        payload =>
        {
            Console.WriteLine();
            Console.WriteLine(
                $"EVENT: {eventName}");

            Console.WriteLine(
                payload.ToString());
        });
}

Guid? joinedGameId = null;

connection.Reconnecting += error =>
{
    Console.WriteLine(
        "SignalR reconnecting...");

    return Task.CompletedTask;
};

connection.Reconnected += async id =>
{
    Console.WriteLine(
        $"SignalR reconnected: {id}");

    if (hubName == "lobby")
    {
        await connection.InvokeAsync("JoinLobby");
    }
    else if (hubName == "game"
             && joinedGameId.HasValue)
    {
        await connection.InvokeAsync(
            "JoinGame",
            joinedGameId.Value);

        Console.WriteLine(
            "Reconnected: fetch the latest game snapshot via REST.");
    }
};

await connection.StartAsync();

Console.WriteLine(
    $"Connected to {hubName} hub.");

if (hubName == "lobby")
{
    await connection.InvokeAsync("JoinLobby");

    Console.WriteLine(
        "Joined lobby group.");
}
else if (hubName == "game")
{
    Console.Write("Game ID: ");

    var text = Console.ReadLine();

    if (!Guid.TryParse(text, out var gameId))
    {
        Console.WriteLine("Invalid game ID.");
        return;
    }

    joinedGameId = gameId;

    await connection.InvokeAsync(
        "JoinGame",
        gameId);

    Console.WriteLine(
        "Joined game group.");
}

Console.WriteLine();
Console.WriteLine(
    "Listening for realtime events. Press Enter to exit.");

Console.ReadLine();

await connection.StopAsync();