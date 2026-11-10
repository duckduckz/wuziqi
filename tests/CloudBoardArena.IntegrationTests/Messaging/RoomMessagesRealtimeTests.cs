namespace CloudBoardArena.IntegrationTests.Messaging;

[Collection("CBA Database")]
public sealed class RoomMessagesRealtimeTests
{
    private readonly CbaWebFactory _factory;

    public RoomMessagesRealtimeTests(CbaWebFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task RoomMessage_IsDeliveredToBothPlayers()
    {
        using var client = _factory.CreateApiClient();

        var host = await TestApi.RegisterAsync(client);
        var guest = await TestApi.RegisterAsync(client);

        // create a waiting room
        using var create = await TestApi.PostAuthorizedAsync(
            client,
            "/api/rooms",
            host.AccessToken,
            new
            {
                name = "Realtime chat test",
                visibility = 0,
                allowSpectators = true
            });

        Assert.Equal(
            HttpStatusCode.Created,
            create.StatusCode);

        var created = await TestApi.ReadJsonAsync(create);
        var roomId = created.GetProperty("id").GetGuid();

        // guest joins
        using var join = await TestApi.PostAuthorizedAsync(
            client,
            $"/api/rooms/{roomId}/join",
            guest.AccessToken,
            new { });

        Assert.Equal(
            HttpStatusCode.OK,
            join.StatusCode);

        // connect both users to the lobby hub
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

        // listen before sending
        using var hostSubscription =
            hostHub.On<JsonElement>(
                "RoomMessageReceived",
                data => hostReceived.TrySetResult(data));

        using var guestSubscription =
            guestHub.On<JsonElement>(
                "RoomMessageReceived",
                data => guestReceived.TrySetResult(data));

        await hostHub.StartAsync();
        await guestHub.StartAsync();

        // both subscribe to the room group
        await hostHub.InvokeAsync(
            "JoinRoom",
            roomId);

        await guestHub.InvokeAsync(
            "JoinRoom",
            roomId);

        // host sends through REST
        using var send = await TestApi.PostAuthorizedAsync(
            client,
            $"/api/rooms/{roomId}/messages",
            host.AccessToken,
            new { content = "Hello from the host!" });

        Assert.Equal(
            HttpStatusCode.Created,
            send.StatusCode);

        var saved = await TestApi.ReadJsonAsync(send);
        var messageId = saved.GetProperty("id").GetGuid();

        // both users should receive the event
        var hostEvent = await hostReceived.Task.WaitAsync(
            TimeSpan.FromSeconds(15));

        var guestEvent = await guestReceived.Task.WaitAsync(
            TimeSpan.FromSeconds(15));

        Assert.Equal(
            messageId,
            hostEvent.GetProperty("id").GetGuid());

        Assert.Equal(
            messageId,
            guestEvent.GetProperty("id").GetGuid());

        Assert.Equal(
            roomId,
            guestEvent.GetProperty("roomId").GetGuid());

        Assert.Equal(
            "Hello from the host!",
            guestEvent.GetProperty("content").GetString());

        Assert.Equal(
            host.UserId,
            guestEvent.GetProperty("sender")
                .GetProperty("userId")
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