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


    [Fact]
    [Trait("Category", "Database")]
    public async Task Receiver_CanOpenConversation_AndReadMessage()
    {
        using var client =
            _factory.CreateApiClient();

        var alice =
            await TestApi.RegisterAsync(client);

        var bob =
            await TestApi.RegisterAsync(client);

        var outsider =
            await TestApi.RegisterAsync(client);

        await TestApi.BecomeFriendsAsync(
            client,
            alice,
            bob);

        // Alice creates a conversation.

        using var create =
            await TestApi.PostAuthorizedAsync(
                client,
                "/api/conversations",
                alice.AccessToken,
                new
                {
                    otherUserId = bob.UserId
                });

        Assert.Equal(
            HttpStatusCode.OK,
            create.StatusCode);

        var created =
            await TestApi.ReadJsonAsync(create);

        var conversationId = created
            .GetProperty("conversationId")
            .GetGuid();

        // Reuse the same conversation.

        using var reuse =
            await TestApi.PostAuthorizedAsync(
                client,
                "/api/conversations",
                bob.AccessToken,
                new
                {
                    otherUserId = alice.UserId
                });

        Assert.Equal(
            HttpStatusCode.OK,
            reuse.StatusCode);

        var reused =
            await TestApi.ReadJsonAsync(reuse);

        Assert.Equal(
            conversationId,
            reused
                .GetProperty("conversationId")
                .GetGuid());

        // Alice sends a message.

        const string content =
            "Hello from Alice!";

        using var send =
            await TestApi.PostAuthorizedAsync(
                client,
                $"/api/conversations/{conversationId}/messages",
                alice.AccessToken,
                new
                {
                    content
                });

        Assert.Equal(
            HttpStatusCode.Created,
            send.StatusCode);

        var sent =
            await TestApi.ReadJsonAsync(send);

        var messageId = sent
            .GetProperty("id")
            .GetGuid();

        // Bob can discover the conversation.

        using var list =
            await TestApi.GetAuthorizedAsync(
                client,
                "/api/conversations?page=1&pageSize=15",
                bob.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            list.StatusCode);

        var conversations =
            await TestApi.ReadJsonAsync(list);

        var conversation = conversations
            .GetProperty("items")
            .EnumerateArray()
            .Single(item =>
                item.GetProperty("conversationId")
                    .GetGuid() == conversationId);

        Assert.Equal(
            alice.UserId,
            conversation
                .GetProperty("otherUserId")
                .GetGuid());

        Assert.Equal(
            1,
            conversation
                .GetProperty("unreadCount")
                .GetInt32());

        Assert.Equal(
            content,
            conversation
                .GetProperty("lastMessagePreview")
                .GetString());

        // Bob opens the conversation details.

        using var details =
            await TestApi.GetAuthorizedAsync(
                client,
                $"/api/conversations/{conversationId}",
                bob.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            details.StatusCode);

        var detail =
            await TestApi.ReadJsonAsync(details);

        Assert.Equal(
            alice.UserId,
            detail
                .GetProperty("otherUserId")
                .GetGuid());

        Assert.False(
            detail
                .GetProperty("isBlocked")
                .GetBoolean());

        // Bob retrieves the persisted message.

        using var history =
            await TestApi.GetAuthorizedAsync(
                client,
                $"/api/conversations/{conversationId}/messages?take=50",
                bob.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            history.StatusCode);

        var messages =
            await TestApi.ReadJsonAsync(history);

        var received = messages
            .EnumerateArray()
            .Single(message =>
                message.GetProperty("id")
                    .GetGuid() == messageId);

        Assert.Equal(
            content,
            received
                .GetProperty("content")
                .GetString());

        // Bob marks the conversation read.

        using var markRead =
            await TestApi.PostAuthorizedAsync(
                client,
                $"/api/conversations/{conversationId}/read",
                bob.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            markRead.StatusCode);

        // Unread counter is now zero.

        using var unread =
            await TestApi.GetAuthorizedAsync(
                client,
                "/api/conversations/unread-count",
                bob.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            unread.StatusCode);

        var unreadResult =
            await TestApi.ReadJsonAsync(unread);

        Assert.Equal(
            0,
            unreadResult
                .GetProperty("unreadCount")
                .GetInt32());

        // Alice can see the read receipt.

        using var senderHistory =
            await TestApi.GetAuthorizedAsync(
                client,
                $"/api/conversations/{conversationId}/messages",
                alice.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            senderHistory.StatusCode);

        var senderMessages =
            await TestApi.ReadJsonAsync(
                senderHistory);

        var readMessage = senderMessages
            .EnumerateArray()
            .Single(message =>
                message.GetProperty("id")
                    .GetGuid() == messageId);

        Assert.NotNull(
            readMessage
                .GetProperty("readAt")
                .GetString());

        // A third player must not access
        // someone else's conversation.

        using var unauthorized =
            await TestApi.GetAuthorizedAsync(
                client,
                $"/api/conversations/{conversationId}",
                outsider.AccessToken);

        Assert.True(
            unauthorized.StatusCode ==
                HttpStatusCode.Forbidden ||
            unauthorized.StatusCode ==
                HttpStatusCode.NotFound);
    }

}