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
}