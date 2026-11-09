namespace CloudBoardArena.IntegrationTests.Messaging;

[Collection("CBA Database")]
public sealed class MessagingApiTests
{
    private readonly CbaWebFactory _factory;

    public MessagingApiTests(CbaWebFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task Friends_Message_Read_Block_PreventsFurtherMessages()
    {
        using var client = _factory.CreateApiClient();

        var alice = await TestApi.RegisterAsync(client);
        var bob = await TestApi.RegisterAsync(client);

        await TestApi.BecomeFriendsAsync(
            client, alice, bob);

        // alice creates a private conversation.
        using var create = await TestApi.PostAuthorizedAsync(
            client,
            "/api/conversations",
            alice.AccessToken,
            new { otherUserId = bob.UserId });

        Assert.Equal(HttpStatusCode.OK, create.StatusCode);

        var created = await TestApi.ReadJsonAsync(create);

        var conversationId = created
            .GetProperty("conversationId")
            .GetGuid();

        // alice sends one private message.
        using var send = await TestApi.PostAuthorizedAsync(
            client,
            $"/api/conversations/{conversationId}/messages",
            alice.AccessToken,
            new { content = "Want to play Gomoku?" });

        Assert.Equal(
            HttpStatusCode.Created,
            send.StatusCode);

        // bob has one unread private message.
        using var unread = await TestApi.GetAuthorizedAsync(
            client,
            "/api/conversations/unread-count",
            bob.AccessToken);

        var unreadJson = await TestApi.ReadJsonAsync(unread);

        Assert.Equal(
            1,
            unreadJson.GetProperty("unreadCount").GetInt32());

        // bob marks the conversation read.
        using var markRead = await TestApi.PostAuthorizedAsync(
            client,
            $"/api/conversations/{conversationId}/read",
            bob.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            markRead.StatusCode);

        // bob blocks Alice.
        using var block = await TestApi.PostAuthorizedAsync(
            client,
            "/api/social/blocks",
            bob.AccessToken,
            new { blockedUserId = alice.UserId });

        Assert.Equal(
            HttpStatusCode.Created,
            block.StatusCode);

        // alice can no longer send to Bob.
        using var rejected = await TestApi.PostAuthorizedAsync(
            client,
            $"/api/conversations/{conversationId}/messages",
            alice.AccessToken,
            new { content = "This must fail" });

        Assert.Equal(
            HttpStatusCode.Forbidden,
            rejected.StatusCode);

        // no additional message was persisted.
        using var history = await TestApi.GetAuthorizedAsync(
            client,
            $"/api/conversations/{conversationId}/messages",
            alice.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            history.StatusCode);

        var messages = await TestApi.ReadJsonAsync(history);

        Assert.Single(messages.EnumerateArray());
    }
}