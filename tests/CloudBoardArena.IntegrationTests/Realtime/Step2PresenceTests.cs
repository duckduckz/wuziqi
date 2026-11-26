namespace CloudBoardArena.IntegrationTests.Realtime;

[Collection("CBA Database")]
public sealed class Step2PresenceTests
{
    private readonly CbaWebFactory _factory;

    public Step2PresenceTests(CbaWebFactory factory)
    {
        _factory = factory;
    }

    private HubConnection CreateConnection(
        string hubPath,
        string token)
    {
        return new HubConnectionBuilder()
            .WithUrl(
                $"https://localhost{hubPath}",
                options =>
                {
                    options.Transports =
                        HttpTransportType.LongPolling;

                    options.HttpMessageHandlerFactory =
                        _ => _factory.Server.CreateHandler();

                    options.AccessTokenProvider =
                        () => Task.FromResult<string?>(token);
                })
            .Build();
    }

    private async Task WaitForOnlinePlayersAsync(
        params Guid[] userIds)
    {
        var registry = _factory.Services
            .GetRequiredService<ConnectionRegistry>();

        var stopwatch = System.Diagnostics.Stopwatch
            .StartNew();

        var timeout = TimeSpan.FromSeconds(10);

        while (stopwatch.Elapsed < timeout)
        {
            var onlineUserIds = await registry
                .GetOnlineUserIdsAsync();

            if (userIds.All(
                userId => onlineUserIds.Contains(userId)))
            {
                return;
            }

            // wait for server-side presence registration.
            await Task.Delay(50);
        }

        var registeredUserIds = await registry
            .GetOnlineUserIdsAsync();

        var missingUserIds = userIds
            .Where(userId =>
                !registeredUserIds.Contains(userId))
            .ToArray();

        Assert.True(
            missingUserIds.Length == 0,
            $"Players were not registered online: " +
            $"{string.Join(", ", missingUserIds)}");
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task FriendsOnly_ReturnsConnectedFriends()
    {
        using var client = _factory.CreateApiClient();

        var alice = await TestApi.RegisterAsync(client);

        var bob = await TestApi.RegisterAsync(client);

        var charlie = await TestApi.RegisterAsync(client);

        // send a friend request from alice to bob.
        using var request = await TestApi.PostAuthorizedAsync(
            client,
            "/api/social/friend-requests",
            alice.AccessToken,
            new
            {
                receiverUserId = bob.UserId
            });

        Assert.Equal(
            HttpStatusCode.Created,
            request.StatusCode);

        var requestJson = await ReadJsonAsync(request);

        var requestId = requestJson
            .GetProperty("requestId")
            .GetGuid();

        // accept the friend request.
        using var accept = await TestApi.PostAuthorizedAsync(
            client,
            $"/api/social/friend-requests/{requestId}/accept",
            bob.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            accept.StatusCode);

        // connect both players to the presence hub.
        await using var bobHub = CreateConnection(
            "/hubs/presence",
            bob.AccessToken);

        await using var charlieHub = CreateConnection(
            "/hubs/presence",
            charlie.AccessToken);

        await bobHub.StartAsync();

        await charlieHub.StartAsync();

        // wait for server-side presence registration.
        await WaitForOnlinePlayersAsync(
            bob.UserId,
            charlie.UserId);

        // retrieve alice's online friends.
        using var response = await TestApi.GetAuthorizedAsync(
            client,
            "/api/players/online?friendsOnly=true",
            alice.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);

        var json = await ReadJsonAsync(response);

        var players = json
            .GetProperty("items")
            .EnumerateArray()
            .Select(item =>
                item.GetProperty("userId").GetGuid())
            .ToArray();

        // bob is a friend, but charlie is not.
        Assert.Contains(
            bob.UserId,
            players);

        Assert.DoesNotContain(
            charlie.UserId,
            players);

        // verify bob's presence in the friends list.
        using var friends = await TestApi.GetAuthorizedAsync(
            client,
            "/api/social/friends",
            alice.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            friends.StatusCode);

        var friendJson = await ReadJsonAsync(friends);

        var bobFriend = friendJson
            .EnumerateArray()
            .Single(item =>
                item.GetProperty("userId").GetGuid()
                    == bob.UserId);

        Assert.Equal(
            1,
            bobFriend
                .GetProperty("presenceStatus")
                .GetInt32());

        // disconnect both players.
        await bobHub.StopAsync();

        await charlieHub.StopAsync();
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task GameChat_RequiresActiveSpectatorSubscription()
    {
        using var client = _factory.CreateApiClient();

        var alice = await TestApi.RegisterAsync(client);
        var bob = await TestApi.RegisterAsync(client);
        var outsider = await TestApi.RegisterAsync(client);

        var (_, gameId) =
            await TestApi.CreateActiveGameAsync(
                client,
                alice,
                bob);

        using var rejected = await TestApi.PostAuthorizedAsync(
            client,
            $"/api/games/{gameId}/chat",
            outsider.AccessToken,
            new { content = "Hello" });

        Assert.Equal(
            HttpStatusCode.Forbidden,
            rejected.StatusCode);

        await using var firstTab = CreateConnection(
            "/hubs/game",
            outsider.AccessToken);

        await using var secondTab = CreateConnection(
            "/hubs/game",
            outsider.AccessToken);

        await firstTab.StartAsync();
        await secondTab.StartAsync();

        await firstTab.InvokeAsync(
            "JoinAsSpectator",
            gameId);

        await secondTab.InvokeAsync(
            "JoinAsSpectator",
            gameId);

        var registry = _factory.Services
            .GetRequiredService<ConnectionRegistry>();

        Assert.Equal(
            1,
            registry.CountSpectators(gameId));

        using var allowed = await TestApi.PostAuthorizedAsync(
            client,
            $"/api/games/{gameId}/chat",
            outsider.AccessToken,
            new { content = "Enjoying the game!" });

        Assert.Equal(
            HttpStatusCode.Created,
            allowed.StatusCode);

        await firstTab.StopAsync();

        Assert.Equal(
            1,
            registry.CountSpectators(gameId));

        await secondTab.StopAsync();

        var stopwatch = System.Diagnostics.Stopwatch.StartNew();

        while (registry.CountSpectators(gameId) != 0
               && stopwatch.Elapsed < TimeSpan.FromSeconds(10))
        {
            await Task.Delay(50);
        }

        // verify that all spectator connections were removed.
        Assert.Equal(
            0,
            registry.CountSpectators(gameId));
        using var rejectedAgain =
            await TestApi.PostAuthorizedAsync(
                client,
                $"/api/games/{gameId}/chat",
                outsider.AccessToken,
                new { content = "Should be rejected" });

        Assert.Equal(
            HttpStatusCode.Forbidden,
            rejectedAgain.StatusCode);
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task Reconnect_MustRejoinSpectatorGroup()
    {
        using var client = _factory.CreateApiClient();

        var alice = await TestApi.RegisterAsync(client);
        var bob = await TestApi.RegisterAsync(client);
        var outsider = await TestApi.RegisterAsync(client);

        var (_, gameId) =
            await TestApi.CreateActiveGameAsync(
                client,
                alice,
                bob);

        // first connection.
        await using (var first = CreateConnection(
            "/hubs/game",
            outsider.AccessToken))
        {
            await first.StartAsync();

            await first.InvokeAsync(
                "JoinAsSpectator",
                gameId);

            await first.StopAsync();
        }

        // reconnect creates a new signalR connection.
        await using var reconnected = CreateConnection(
            "/hubs/game",
            outsider.AccessToken);

        await reconnected.StartAsync();

        // new connection not rejoined yet.
        using var beforeRejoin = await TestApi.PostAuthorizedAsync(
            client,
            $"/api/games/{gameId}/chat",
            outsider.AccessToken,
            new { content = "Before rejoining" });

        Assert.Equal(
            HttpStatusCode.Forbidden,
            beforeRejoin.StatusCode);

        await reconnected.InvokeAsync(
            "JoinAsSpectator",
            gameId);

        // after rejoining, chat is permitted.
        using var afterRejoin = await TestApi.PostAuthorizedAsync(
            client,
            $"/api/games/{gameId}/chat",
            outsider.AccessToken,
            new { content = "Back in the game" });

        Assert.Equal(
            HttpStatusCode.Created,
            afterRejoin.StatusCode);

        await reconnected.StopAsync();
    }

    private static async Task<JsonElement> ReadJsonAsync(
        HttpResponseMessage response)
    {
        using var document = JsonDocument.Parse(
            await response.Content.ReadAsStringAsync());

        return document.RootElement.Clone();
    }
}