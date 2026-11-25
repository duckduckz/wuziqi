namespace CloudBoardArena.IntegrationTests.Messaging;

[Collection("CBA Database")]
public sealed class GuestLobbyApiTests
{
    private readonly CbaWebFactory _factory;

    public GuestLobbyApiTests(CbaWebFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task AnonymousVisitor_CanReadLobbyChat()
    {
        using var client = _factory.CreateApiClient();

        using var response = await client.GetAsync(
            "/api/messages/lobby?take=20");

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task Guest_CanSendLobbyMessage()
    {
        using var client = _factory.CreateApiClient();

        using var createGuest =
            await client.PostAsync(
                "/api/auth/guest",
                content: null);

        Assert.Equal(
            HttpStatusCode.Created,
            createGuest.StatusCode);

        var guest =
            await TestApi.ReadJsonAsync(createGuest);

        var token = guest
            .GetProperty("accessToken")
            .GetString()!;

        var roles = guest
            .GetProperty("user")
            .GetProperty("roles")
            .EnumerateArray()
            .Select(x => x.GetString())
            .ToArray();

        Assert.Contains("Guest", roles);
        Assert.DoesNotContain("Player", roles);

        using var sent =
            await TestApi.PostAuthorizedAsync(
                client,
                "/api/messages/lobby/guest",
                token,
                new
                {
                    content = "Hello from a guest!"
                });

        Assert.Equal(
            HttpStatusCode.Created,
            sent.StatusCode);

        var message =
            await TestApi.ReadJsonAsync(sent);

        Assert.Equal(
            "Hello from a guest!",
            message.GetProperty("content").GetString());

        Assert.StartsWith(
            "Guest-",
            message.GetProperty("senderUsername")
                .GetString());


        var senderUsername = message
            .GetProperty("senderUsername")
            .GetString();

        Assert.False(
            string.IsNullOrWhiteSpace(senderUsername));

        Assert.Equal(
            senderUsername,
            message.GetProperty("senderDisplayName")
                .GetString());

        // Reload messages from the database.
        using var historyResponse =
            await client.GetAsync(
                "/api/messages/lobby?take=20");

        Assert.Equal(
            HttpStatusCode.OK,
            historyResponse.StatusCode);

        var history =
            await TestApi.ReadJsonAsync(historyResponse);

        var savedMessage = history
            .EnumerateArray()
            .Single(item =>
                item.GetProperty("id").GetGuid() ==
                message.GetProperty("id").GetGuid());

        Assert.Equal(
            senderUsername,
            savedMessage
                .GetProperty("senderDisplayName")
                .GetString());

    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task Guest_CannotAccessPrivateFeatures()
    {
        using var client = _factory.CreateApiClient();

        using var createGuest =
            await client.PostAsync(
                "/api/auth/guest",
                content: null);

        Assert.Equal(
            HttpStatusCode.Created,
            createGuest.StatusCode);

        var guest =
            await TestApi.ReadJsonAsync(createGuest);

        var token = guest
            .GetProperty("accessToken")
            .GetString()!;

        // Private conversations require a real account.
        using var conversation =
            await TestApi.PostAuthorizedAsync(
                client,
                "/api/conversations",
                token,
                new
                {
                    otherUserId = Guid.NewGuid()
                });

        Assert.Equal(
            HttpStatusCode.Forbidden,
            conversation.StatusCode);

        // Standard player chat endpoint is not for Guests.
        using var playerChat =
            await TestApi.PostAuthorizedAsync(
                client,
                "/api/messages/lobby",
                token,
                new
                {
                    content = "Wrong endpoint"
                });

        Assert.Equal(
            HttpStatusCode.Forbidden,
            playerChat.StatusCode);

        // Room creation is registered-player only.
        using var room =
            await TestApi.PostAuthorizedAsync(
                client,
                "/api/rooms",
                token,
                new
                {
                    name = "Guest Room",
                    visibility = 0,
                    allowSpectators = true
                });

        Assert.Equal(
            HttpStatusCode.Forbidden,
            room.StatusCode);

        // Guest must not enter ranked matchmaking.
        using var matchmaking =
            await TestApi.PostAuthorizedAsync(
                client,
                "/api/matchmaking/search",
                token);

        Assert.Equal(
            HttpStatusCode.Forbidden,
            matchmaking.StatusCode);
    }


    [Fact]
    [Trait("Category", "Database")]
    public async Task RegisteredPlayer_CannotSendPrivateInteractionsToGuest()
    {
        using var client =
            _factory.CreateApiClient();

        // Create a registered player.
        var player =
            await TestApi.RegisterAsync(client);

        // Create a Guest.
        using var guestResponse =
            await client.PostAsync(
                "/api/auth/guest",
                content: null);

        Assert.Equal(
            HttpStatusCode.Created,
            guestResponse.StatusCode);

        var guest =
            await TestApi.ReadJsonAsync(
                guestResponse);

        var guestId = guest
            .GetProperty("user")
            .GetProperty("id")
            .GetGuid();

        // registered users cannot add Guests.
        using var friendRequest =
            await TestApi.PostAuthorizedAsync(
                client,
                "/api/social/friend-requests",
                player.AccessToken,
                new
                {
                    receiverUserId = guestId
                });

        Assert.Equal(
            HttpStatusCode.Forbidden,
            friendRequest.StatusCode);

        // registered users cannot create private conversations with Guests.
        using var conversation =
            await TestApi.PostAuthorizedAsync(
                client,
                "/api/conversations",
                player.AccessToken,
                new
                {
                    otherUserId = guestId
                });

        Assert.Equal(
            HttpStatusCode.Forbidden,
            conversation.StatusCode);
    }



    [Fact]
    [Trait("Category", "Database")]
    public async Task OnlinePlayers_ContainsGeneratedGuestName()
    {
        using var client =
            _factory.CreateApiClient();

        var player =
            await TestApi.RegisterAsync(client);

        using var guestResponse =
            await client.PostAsync(
                "/api/auth/guest",
                content: null);

        Assert.Equal(
            HttpStatusCode.Created,
            guestResponse.StatusCode);

        var guest =
            await TestApi.ReadJsonAsync(
                guestResponse);

        var guestUser =
            guest.GetProperty("user");

        var guestId = guestUser
            .GetProperty("id")
            .GetGuid();

        var guestName = guestUser
            .GetProperty("userName")
            .GetString();

        var registry = _factory.Services
            .GetRequiredService<ConnectionRegistry>();

        var connectionId =
            $"test-guest-{Guid.NewGuid():N}";

        registry.Connect(
            connectionId,
            guestId);

        try
        {
            using var response =
                await TestApi.GetAuthorizedAsync(
                    client,
                    "/api/players/online?page=1&pageSize=100",
                    player.AccessToken);

            Assert.Equal(
                HttpStatusCode.OK,
                response.StatusCode);

            var result =
                await TestApi.ReadJsonAsync(response);

            var onlineGuest = result
                .GetProperty("items")
                .EnumerateArray()
                .Single(item =>
                    item.GetProperty("userId").GetGuid()
                    == guestId);

            Assert.True(
                onlineGuest
                    .GetProperty("isGuest")
                    .GetBoolean());

            Assert.Equal(
                guestName,
                onlineGuest
                    .GetProperty("username")
                    .GetString());

            Assert.Equal(
                guestName,
                onlineGuest
                    .GetProperty("displayName")
                    .GetString());
        }
        finally
        {
            registry.Disconnect(connectionId);
        }
    }



}
