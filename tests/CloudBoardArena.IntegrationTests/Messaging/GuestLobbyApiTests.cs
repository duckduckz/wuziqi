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
}
