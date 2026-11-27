namespace CloudBoardArena.IntegrationTests.Realtime;

[Collection("CBA Database")]
public sealed class SignalRHubTests
{
    private readonly CbaWebFactory _factory;

    public SignalRHubTests(CbaWebFactory factory)
    {
        _factory = factory;
    }

    private HubConnection CreateGameConnection(
        string token)
    {
        return new HubConnectionBuilder()
            .WithUrl(
                "https://localhost/hubs/game",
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

    [Fact]
    [Trait("Category", "Database")]
    public async Task GameHub_RejectsAnonymousNegotiation()
    {
        using var client = _factory.CreateApiClient();

        using var response = await client.PostAsync(
            "/hubs/game/negotiate?negotiateVersion=1",
            content: null);

        Assert.Equal(
            HttpStatusCode.Unauthorized,
            response.StatusCode);
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task AuthorizedPlayer_ReceivesMovePlaced()
    {
        using var client = _factory.CreateApiClient();

        var alice = await TestApi.RegisterAsync(client);
        var bob = await TestApi.RegisterAsync(client);

        var (_, gameId) =
            await TestApi.CreateActiveGameAsync(
                client, alice, bob);

        await using var connection =
            CreateGameConnection(alice.AccessToken);

        var eventReceived =
            new TaskCompletionSource<JsonElement>(
                TaskCreationOptions.RunContinuationsAsynchronously);

        // Register listener BEFORE starting the connection.
        using var subscription =
            connection.On<JsonElement>(
                "MovePlaced",
                payload => eventReceived.TrySetResult(payload));

        await connection.StartAsync();

        // Authorization is checked in GameHub.JoinGame().
        await connection.InvokeAsync(
            "JoinGame",
            gameId);

        // Alice makes a legal first move using REST.
        using var move = await TestApi.PostAuthorizedAsync(
            client,
            $"/api/games/{gameId}/moves",
            alice.AccessToken,
            new { row = 7, column = 7 });

        Assert.Equal(
            HttpStatusCode.Created,
            move.StatusCode);

        // No arbitrary sleeps: await the real event.
        var received = await eventReceived.Task.WaitAsync(
            TimeSpan.FromSeconds(15));

        Assert.Equal(
            gameId,
            received.GetProperty("gameId").GetGuid());

        Assert.Equal(
            7,
            received.GetProperty("row").GetInt32());

        Assert.Equal(
            7,
            received.GetProperty("column").GetInt32());

        await connection.StopAsync();
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task PrivateGame_RejectsUninvitedSpectator()
    {
        using var client = _factory.CreateApiClient();

        var alice = await TestApi.RegisterAsync(client);
        var bob = await TestApi.RegisterAsync(client);
        var outsider = await TestApi.RegisterAsync(client);

        // Private room, no spectators.
        using var create = await TestApi.PostAuthorizedAsync(
            client,
            "/api/rooms",
            alice.AccessToken,
            new
            {
                name = "Private integration match",
                visibility = 1,
                allowSpectators = false,
                password = "PrivateTest123!"
            });

        Assert.Equal(
            HttpStatusCode.Created,
            create.StatusCode);

        using var created = JsonDocument.Parse(
            await create.Content.ReadAsStringAsync());

        var roomId = created.RootElement
            .GetProperty("id").GetGuid();

        using var join = await TestApi.PostAuthorizedAsync(
            client,
            $"/api/rooms/{roomId}/join",
            bob.AccessToken,
            new { password = "PrivateTest123!" });

        Assert.Equal(
            HttpStatusCode.OK,
            join.StatusCode);

        // here confirm joining no longer creates an active game
        var waiting = await TestApi.ReadJsonAsync(join);

        Assert.Equal(
            JsonValueKind.Null,
            waiting.GetProperty("gameId").ValueKind);

        // host starts the private game
        using var start = await TestApi.PostAuthorizedAsync(
            client,
            $"/api/rooms/{roomId}/start",
            alice.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            start.StatusCode);

        var started = await TestApi.ReadJsonAsync(start);

        var gameId = started
            .GetProperty("gameId")
            .GetGuid();

        await using var connection =
            CreateGameConnection(outsider.AccessToken);

        // authentication succeeds, but game authorization fails.
        await connection.StartAsync();

        await Assert.ThrowsAsync<HubException>(
            () => connection.InvokeAsync(
                "JoinGame",
                gameId));

        await connection.StopAsync();
    }


    [Fact]
    [Trait("Category", "Database")]
    public async Task GameHub_RejectsExcessiveInvocations()
    {
        using var client =
            _factory.CreateApiClient();

        var player =
            await TestApi.RegisterAsync(client);

        await using var connection =
            CreateGameConnection(
                player.AccessToken);

        await connection.StartAsync();

        var unusedGameId = Guid.NewGuid();

        // consume the existing eight-call connection budget
        for (var i = 0; i < 8; i++)
        {
            await connection.InvokeAsync(
                "LeaveGame",
                unusedGameId);
        }

        // the ninth invocation should be rejected
        var exception =
            await Assert.ThrowsAsync<HubException>(
                () => connection.InvokeAsync(
                    "LeaveGame",
                    unusedGameId));

        Assert.Contains(
            "Too many realtime subscription calls",
            exception.Message);

        await connection.StopAsync();
    }

}