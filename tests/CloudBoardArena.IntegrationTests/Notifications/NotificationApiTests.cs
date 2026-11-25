namespace CloudBoardArena.IntegrationTests.Notifications;

[Collection("CBA Database")]
public sealed class NotificationApiTests
{
    private readonly CbaWebFactory _factory;

    public NotificationApiTests(CbaWebFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task OfflineUser_RecoversUnreadNotification()
    {
        using var client = _factory.CreateApiClient();

        var alice = await TestApi.RegisterAsync(client);
        var bob = await TestApi.RegisterAsync(client);

        // bob has no active SignalR connection.
        using var request = await TestApi.PostAuthorizedAsync(
            client,
            "/api/social/friend-requests",
            alice.AccessToken,
            new { receiverUserId = bob.UserId });

        Assert.Equal(
            HttpStatusCode.Created,
            request.StatusCode);

        // bob later retrieves his notification through REST.
        using var unread = await TestApi.GetAuthorizedAsync(
            client,
            "/api/notifications/unread-count",
            bob.AccessToken);

        Assert.Equal(HttpStatusCode.OK, unread.StatusCode);

        var unreadJson = await TestApi.ReadJsonAsync(unread);

        Assert.Equal(
            1,
            unreadJson.GetProperty("unreadCount").GetInt32());

        using var notifications = await TestApi.GetAuthorizedAsync(
            client,
            "/api/notifications?unreadOnly=true",
            bob.AccessToken);

        var list = await TestApi.ReadJsonAsync(notifications);

        Assert.Single(
            list.GetProperty("items").EnumerateArray());

        // bob gets all notifications.
        using var markAll = await TestApi.PostAuthorizedAsync(
            client,
            "/api/notifications/read-all",
            bob.AccessToken);

        Assert.Equal(HttpStatusCode.OK, markAll.StatusCode);

        // no unread notifications remain.
        using var after = await TestApi.GetAuthorizedAsync(
            client,
            "/api/notifications/unread-count",
            bob.AccessToken);

        var afterJson = await TestApi.ReadJsonAsync(after);

        Assert.Equal(
            0,
            afterJson.GetProperty("unreadCount").GetInt32());
    }


    [Fact]
    [Trait("Category", "Database")]
    public async Task MarkRead_UpdatesNotificationAndUnreadCount()
    {
        using var client =
            _factory.CreateApiClient();

        var alice =
            await TestApi.RegisterAsync(client);

        var bob =
            await TestApi.RegisterAsync(client);

        using var request =
            await TestApi.PostAuthorizedAsync(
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

        // Bob retrieves unread notifications.

        using var response =
            await TestApi.GetAuthorizedAsync(
                client,
                "/api/notifications?unreadOnly=true&page=1&pageSize=15",
                bob.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);

        var result =
            await TestApi.ReadJsonAsync(response);

        var notification = result
            .GetProperty("items")
            .EnumerateArray()
            .Single();

        var notificationId = notification
            .GetProperty("id")
            .GetGuid();

        Assert.Equal(
            JsonValueKind.Null,
            notification
                .GetProperty("readAt")
                .ValueKind);

        // Mark only this notification as read.

        using var markRead =
            await TestApi.PostAuthorizedAsync(
                client,
                $"/api/notifications/{notificationId}/read",
                bob.AccessToken);

        Assert.Equal(
            HttpStatusCode.NoContent,
            markRead.StatusCode);

        // The unread count must become zero.

        using var unread =
            await TestApi.GetAuthorizedAsync(
                client,
                "/api/notifications/unread-count",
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

        // Reading a notification does not delete it.

        using var all =
            await TestApi.GetAuthorizedAsync(
                client,
                "/api/notifications?unreadOnly=false",
                bob.AccessToken);

        var allResult =
            await TestApi.ReadJsonAsync(all);

        var savedNotification = allResult
            .GetProperty("items")
            .EnumerateArray()
            .Single(item =>
                item.GetProperty("id").GetGuid() ==
                    notificationId);

        Assert.NotEqual(
            JsonValueKind.Null,
            savedNotification
                .GetProperty("readAt")
                .ValueKind);

        // Marking the notification read must not accept the friend request.

        using var requests =
            await TestApi.GetAuthorizedAsync(
                client,
                "/api/social/friend-requests/received",
                bob.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            requests.StatusCode);

        var requestResult =
            await TestApi.ReadJsonAsync(requests);

        var pendingRequest =
            requestResult
                .EnumerateArray()
                .Single();

        Assert.Equal(
            0,
            pendingRequest
                .GetProperty("status")
                .GetInt32());
    }


    [Fact]
    [Trait("Category", "Database")]
    public async Task Player_CannotMarkAnotherPlayersNotificationRead()
    {
        using var client =
            _factory.CreateApiClient();

        var alice =
            await TestApi.RegisterAsync(client);

        var bob =
            await TestApi.RegisterAsync(client);

        using var request =
            await TestApi.PostAuthorizedAsync(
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

        using var notifications =
            await TestApi.GetAuthorizedAsync(
                client,
                "/api/notifications?unreadOnly=true",
                bob.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            notifications.StatusCode);

        var result =
            await TestApi.ReadJsonAsync(
                notifications);

        var notificationId = result
            .GetProperty("items")
            .EnumerateArray()
            .Single()
            .GetProperty("id")
            .GetGuid();

        // Alice tries to mark Bob's notification.

        using var forbidden =
            await TestApi.PostAuthorizedAsync(
                client,
                $"/api/notifications/{notificationId}/read",
                alice.AccessToken);

        Assert.Equal(
            HttpStatusCode.NotFound,
            forbidden.StatusCode);

        // Bob's notification remains unread.

        using var unread =
            await TestApi.GetAuthorizedAsync(
                client,
                "/api/notifications/unread-count",
                bob.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            unread.StatusCode);

        var unreadResult =
            await TestApi.ReadJsonAsync(unread);

        Assert.Equal(
            1,
            unreadResult
                .GetProperty("unreadCount")
                .GetInt32());
    }


    [Fact]
    [Trait("Category", "Database")]
    public async Task Guest_CannotAccessNotificationCenter()
    {
        using var client =
            _factory.CreateApiClient();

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

        using var notifications =
            await TestApi.GetAuthorizedAsync(
                client,
                "/api/notifications",
                token);

        Assert.Equal(
            HttpStatusCode.Forbidden,
            notifications.StatusCode);

        using var unread =
            await TestApi.GetAuthorizedAsync(
                client,
                "/api/notifications/unread-count",
                token);

        Assert.Equal(
            HttpStatusCode.Forbidden,
            unread.StatusCode);

        using var markRead =
            await TestApi.PostAuthorizedAsync(
                client,
                $"/api/notifications/{Guid.NewGuid()}/read",
                token);

        Assert.Equal(
            HttpStatusCode.Forbidden,
            markRead.StatusCode);

        using var markAllRead =
            await TestApi.PostAuthorizedAsync(
                client,
                "/api/notifications/read-all",
                token);

        Assert.Equal(
            HttpStatusCode.Forbidden,
            markAllRead.StatusCode);
    }



}

