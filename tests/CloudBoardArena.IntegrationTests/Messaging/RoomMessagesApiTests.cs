namespace CloudBoardArena.IntegrationTests.Messaging;

[Collection("CBA Database")]
public sealed class RoomMessagesApiTests
{
    private readonly CbaWebFactory _factory;

    public RoomMessagesApiTests(CbaWebFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task WaitingRoom_MembersCanChat_OutsiderCannot()
    {
        using var client = _factory.CreateApiClient();

        var host = await TestApi.RegisterAsync(client);
        var guest = await TestApi.RegisterAsync(client);
        var outsider = await TestApi.RegisterAsync(client);

        // host creates a public waiting room
        using var create = await TestApi.PostAuthorizedAsync(
            client,
            "/api/rooms",
            host.AccessToken,
            new
            {
                name = "Room chat test",
                visibility = 0,
                allowSpectators = true
            });

        Assert.Equal(
            HttpStatusCode.Created,
            create.StatusCode);

        var created = await TestApi.ReadJsonAsync(create);
        var roomId = created.GetProperty("id").GetGuid();

        // outsider cannot read a public room's private chat
        using var forbiddenRead =
            await TestApi.GetAuthorizedAsync(
                client,
                $"/api/rooms/{roomId}/messages",
                outsider.AccessToken);

        Assert.Equal(
            HttpStatusCode.Forbidden,
            forbiddenRead.StatusCode);

        // outsider cannot send a message
        using var forbiddenSend =
            await TestApi.PostAuthorizedAsync(
                client,
                $"/api/rooms/{roomId}/messages",
                outsider.AccessToken,
                new { content = "Hello!" });

        Assert.Equal(
            HttpStatusCode.Forbidden,
            forbiddenSend.StatusCode);

        // host sends a message
        using var hostSend =
            await TestApi.PostAuthorizedAsync(
                client,
                $"/api/rooms/{roomId}/messages",
                host.AccessToken,
                new { content = "Welcome to my room!" });

        Assert.Equal(
            HttpStatusCode.Created,
            hostSend.StatusCode);

        var first = await TestApi.ReadJsonAsync(hostSend);

        Assert.Equal(
            host.UserId,
            first.GetProperty("senderUserId").GetGuid());

        Assert.Equal(
            "Welcome to my room!",
            first.GetProperty("content").GetString());

        // guest joins the waiting room
        using var join =
            await TestApi.PostAuthorizedAsync(
                client,
                $"/api/rooms/{roomId}/join",
                guest.AccessToken,
                new { });

        Assert.Equal(
            HttpStatusCode.OK,
            join.StatusCode);

        // guest sends a message
        using var guestSend =
            await TestApi.PostAuthorizedAsync(
                client,
                $"/api/rooms/{roomId}/messages",
                guest.AccessToken,
                new { content = "Ready to play!" });

        Assert.Equal(
            HttpStatusCode.Created,
            guestSend.StatusCode);

        // both messages are persisted
        using var history =
            await TestApi.GetAuthorizedAsync(
                client,
                $"/api/rooms/{roomId}/messages?take=50",
                host.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            history.StatusCode);

        var messages = await TestApi.ReadJsonAsync(history);

        Assert.Equal(
            2,
            messages.GetArrayLength());

        using var scope = _factory.Services.CreateScope();

        var db = scope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();

        Assert.Equal(
            2,
            await db.RoomMessages.CountAsync(
                message => message.RoomId == roomId));
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task StartGame_ClosesRoomChatForSending()
    {
        using var client = _factory.CreateApiClient();

        var host = await TestApi.RegisterAsync(client);
        var guest = await TestApi.RegisterAsync(client);

        using var create = await TestApi.PostAuthorizedAsync(
            client,
            "/api/rooms",
            host.AccessToken,
            new
            {
                name = "Room chat lifecycle",
                visibility = 0,
                allowSpectators = true
            });

        Assert.Equal(
            HttpStatusCode.Created,
            create.StatusCode);

        var created = await TestApi.ReadJsonAsync(create);
        var roomId = created.GetProperty("id").GetGuid();

        using var initialMessage =
            await TestApi.PostAuthorizedAsync(
                client,
                $"/api/rooms/{roomId}/messages",
                host.AccessToken,
                new { content = "Starting soon!" });

        Assert.Equal(
            HttpStatusCode.Created,
            initialMessage.StatusCode);

        using var join = await TestApi.PostAuthorizedAsync(
            client,
            $"/api/rooms/{roomId}/join",
            guest.AccessToken,
            new { });

        Assert.Equal(
            HttpStatusCode.OK,
            join.StatusCode);

        // host starts the actual game
        using var start = await TestApi.PostAuthorizedAsync(
            client,
            $"/api/rooms/{roomId}/start",
            host.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            start.StatusCode);

        // room chat no longer accepts new messages
        using var rejected = await TestApi.PostAuthorizedAsync(
            client,
            $"/api/rooms/{roomId}/messages",
            guest.AccessToken,
            new { content = "This should fail." });

        Assert.Equal(
            HttpStatusCode.Conflict,
            rejected.StatusCode);

        // existing messages stay readable
        using var history = await TestApi.GetAuthorizedAsync(
            client,
            $"/api/rooms/{roomId}/messages",
            guest.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            history.StatusCode);

        var messages = await TestApi.ReadJsonAsync(history);

        Assert.Single(messages.EnumerateArray());

        // database contains no extra messages
        using var scope = _factory.Services.CreateScope();

        var db = scope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();

        Assert.Equal(
            1,
            await db.RoomMessages.CountAsync(
                message => message.RoomId == roomId));
    }
}