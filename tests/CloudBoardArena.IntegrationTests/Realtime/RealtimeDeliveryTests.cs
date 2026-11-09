namespace CloudBoardArena.IntegrationTests.Realtime;

[Collection("CBA Database")]
public sealed class RealtimeDeliveryTests
{
    private readonly CbaWebFactory _factory;

    public RealtimeDeliveryTests(CbaWebFactory factory)
    {
        _factory = factory;
    }

    private HubConnection CreateGameConnection(string token)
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
    public async Task CommittedMove_ReachesBothPlayersAndSpectator()
    {
        using var client = _factory.CreateApiClient();

        var alice = await TestApi.RegisterAsync(client);
        var bob = await TestApi.RegisterAsync(client);
        var spectator = await TestApi.RegisterAsync(client);

        var (_, gameId) =
            await TestApi.CreateActiveGameAsync(
                client, alice, bob);

        await using var aliceHub =
            CreateGameConnection(alice.AccessToken);

        await using var bobHub =
            CreateGameConnection(bob.AccessToken);

        await using var spectatorHub =
            CreateGameConnection(spectator.AccessToken);

        var received = new[]
        {
            new TaskCompletionSource<JsonElement>(
                TaskCreationOptions.RunContinuationsAsynchronously),

            new TaskCompletionSource<JsonElement>(
                TaskCreationOptions.RunContinuationsAsynchronously),

            new TaskCompletionSource<JsonElement>(
                TaskCreationOptions.RunContinuationsAsynchronously)
        };

        using var subA = aliceHub.On<JsonElement>(
            "MovePlaced",
            payload => received[0].TrySetResult(payload));

        using var subB = bobHub.On<JsonElement>(
            "MovePlaced",
            payload => received[1].TrySetResult(payload));

        using var subSpectator = spectatorHub.On<JsonElement>(
            "MovePlaced",
            payload => received[2].TrySetResult(payload));

        await aliceHub.StartAsync();
        await bobHub.StartAsync();
        await spectatorHub.StartAsync();

        await aliceHub.InvokeAsync("JoinGame", gameId);
        await bobHub.InvokeAsync("JoinGame", gameId);

        await spectatorHub.InvokeAsync(
            "JoinAsSpectator", gameId);

        using var move = await TestApi.PostAuthorizedAsync(
            client,
            $"/api/games/{gameId}/moves",
            alice.AccessToken,
            new { row = 7, column = 7 });

        Assert.Equal(
            HttpStatusCode.Created,
            move.StatusCode);

        // All three clients receive the event.
        var events = await Task.WhenAll(
            received.Select(source => source.Task))
            .WaitAsync(TimeSpan.FromSeconds(15));

        Assert.Equal(3, events.Length);

        foreach (var payload in events)
        {
            Assert.Equal(
                gameId,
                payload.GetProperty("gameId").GetGuid());

            Assert.Equal(
                7,
                payload.GetProperty("row").GetInt32());

            Assert.Equal(
                7,
                payload.GetProperty("column").GetInt32());
        }

        // alice take another move out of turn.
        using var rejected = await TestApi.PostAuthorizedAsync(
            client,
            $"/api/games/{gameId}/moves",
            alice.AccessToken,
            new { row = 7, column = 8 });

        Assert.Equal(
            HttpStatusCode.Conflict,
            rejected.StatusCode);

        // verify only one committed move exists.
        using var history = await TestApi.GetAuthorizedAsync(
            client,
            $"/api/games/{gameId}/moves",
            alice.AccessToken);

        var moves = await TestApi.ReadJsonAsync(history);

        Assert.Single(moves.EnumerateArray());

        await aliceHub.StopAsync();
        await bobHub.StopAsync();
        await spectatorHub.StopAsync();
    }
}