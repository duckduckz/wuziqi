namespace CloudBoardArena.IntegrationTests.Rooms;

[Collection("CBA Database")]
public sealed class RoomStartRealtimeTests
{
    private readonly CbaWebFactory _factory;

    public RoomStartRealtimeTests(CbaWebFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task HostStartsGame_BothPlayersReceiveEvent()
    {
        using var client = _factory.CreateApiClient();

        var host = await TestApi.RegisterAsync(client);
        var guest = await TestApi.RegisterAsync(client);

        // host creates a waiting room
        using var create = await TestApi.PostAuthorizedAsync(
            client,
            "/api/rooms",
            host.AccessToken,
            new
            {
                name = "Realtime start test",
                visibility = 0,
                allowSpectators = true
            });

        Assert.Equal(
            HttpStatusCode.Created,
            create.StatusCode);

        var created = await TestApi.ReadJsonAsync(create);

        var roomId = created
            .GetProperty("id")
            .GetGuid();

        // guest fills the second seat
        using var join = await TestApi.PostAuthorizedAsync(
            client,
            $"/api/rooms/{roomId}/join",
            guest.AccessToken,
            new { });

        Assert.Equal(
            HttpStatusCode.OK,
            join.StatusCode);

        // create the two lobby hub connections
        await using var hostHub =
            CreateLobbyConnection(host.AccessToken);

        await using var guestHub =
            CreateLobbyConnection(guest.AccessToken);

        var hostReceived =
            new TaskCompletionSource<JsonElement>(
                TaskCreationOptions.RunContinuationsAsynchronously);

        var guestReceived =
            new TaskCompletionSource<JsonElement>(
                TaskCreationOptions.RunContinuationsAsynchronously);

        // listen before starting the match
        using var hostSubscription =
            hostHub.On<JsonElement>(
                "GameStarted",
                payload =>
                    hostReceived.TrySetResult(payload));

        using var guestSubscription =
            guestHub.On<JsonElement>(
                "GameStarted",
                payload =>
                    guestReceived.TrySetResult(payload));

        await hostHub.StartAsync();
        await guestHub.StartAsync();

        // both players subscribe to the same room
        await hostHub.InvokeAsync(
            "JoinRoom",
            roomId);

        await guestHub.InvokeAsync(
            "JoinRoom",
            roomId);

        // the host manually starts the match
        using var start = await TestApi.PostAuthorizedAsync(
            client,
            $"/api/rooms/{roomId}/start",
            host.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            start.StatusCode);

        var started = await TestApi.ReadJsonAsync(start);

        var gameId = started
            .GetProperty("gameId")
            .GetGuid();

        // both players receive the committed game event
        var hostEvent = await hostReceived.Task.WaitAsync(
            TimeSpan.FromSeconds(15));

        var guestEvent = await guestReceived.Task.WaitAsync(
            TimeSpan.FromSeconds(15));

        Assert.Equal(
            roomId,
            hostEvent.GetProperty("roomId").GetGuid());

        Assert.Equal(
            roomId,
            guestEvent.GetProperty("roomId").GetGuid());

        Assert.Equal(
            gameId,
            hostEvent.GetProperty("gameId").GetGuid());

        Assert.Equal(
            gameId,
            guestEvent.GetProperty("gameId").GetGuid());

        Assert.Equal(
            host.UserId,
            hostEvent.GetProperty("currentTurnUserId")
                .GetGuid());

        await hostHub.StopAsync();
        await guestHub.StopAsync();
    }

    private HubConnection CreateLobbyConnection(
        string token)
    {
        return new HubConnectionBuilder()
            .WithUrl(
                "https://localhost/hubs/lobby",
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
}