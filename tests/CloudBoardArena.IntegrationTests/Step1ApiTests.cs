
using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using CloudBoardArena.IntegrationTests.Infrastructure;
using Microsoft.AspNetCore.Http.Connections;
using Microsoft.AspNetCore.SignalR.Client;
using Xunit;

namespace CloudBoardArena.IntegrationTests;

[Collection("CBA Database")]
public sealed class Step1ApiTests
{
    private readonly CbaWebFactory _factory;

    public Step1ApiTests(CbaWebFactory factory)
    {
        _factory = factory;
    }

    // STEP 1A: LOGOUT ALL DEVICES

    [Fact]
    [Trait("Category", "Database")]
    public async Task LogoutAll_RevokesBothSessions()
    {
        using var first = _factory.CreateApiClient();
        using var second = _factory.CreateApiClient();

        var username =
            "logout_" + Guid.NewGuid().ToString("N")[..8];

        const string password = "Integration123!";

        // Register on the first device.
        using var register = await first.PostAsJsonAsync(
            "/api/auth/register",
            new
            {
                userName = username,
                email = $"{username}@example.test",
                password
            });

        Assert.Equal(
            HttpStatusCode.Created,
            register.StatusCode);

        var registered = await ReadJsonAsync(register);

        var accessToken = registered
            .GetProperty("accessToken")
            .GetString();

        first.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue(
                "Bearer",
                accessToken);

        // Login with the same account on another device.
        using var login = await second.PostAsJsonAsync(
            "/api/auth/login",
            new
            {
                userNameOrEmail = username,
                password
            });

        Assert.Equal(HttpStatusCode.OK, login.StatusCode);

        // Device one logs out every device.
        using var logout = await first.PostAsync(
            "/api/auth/logout-all",
            null);

        Assert.Equal(
            HttpStatusCode.NoContent,
            logout.StatusCode);

        // First device can no longer refresh.
        using var firstRefresh = await first.PostAsync(
            "/api/auth/refresh",
            null);

        Assert.Equal(
            HttpStatusCode.Unauthorized,
            firstRefresh.StatusCode);

        // Second device can no longer refresh either.
        using var secondRefresh = await second.PostAsync(
            "/api/auth/refresh",
            null);

        Assert.Equal(
            HttpStatusCode.Unauthorized,
            secondRefresh.StatusCode);
    }

    // STEP 1B + 1C: DM PREVIEW, COUNTS, NOTIFICATIONS

    [Fact]
    [Trait("Category", "Database")]
    public async Task Messaging_ReadStatesAndPreview_Work()
    {
        using var client = _factory.CreateApiClient();

        var alice = await TestApi.RegisterAsync(client);
        var bob = await TestApi.RegisterAsync(client);

        // Alice creates a conversation with Bob.
        using var create = await TestApi.PostAuthorizedAsync(
            client,
            "/api/conversations",
            alice.AccessToken,
            new { otherUserId = bob.UserId });

        Assert.Equal(HttpStatusCode.OK, create.StatusCode);

        var created = await ReadJsonAsync(create);
        var conversationId = created
            .GetProperty("conversationId")
            .GetGuid();

        // Alice sends two messages.
        foreach (var content in new[]
        {
            "Want to play?",
            "At 7 PM?"
        })
        {
            using var send = await TestApi.PostAuthorizedAsync(
                client,
                $"/api/conversations/{conversationId}/messages",
                alice.AccessToken,
                new { content });

            Assert.Equal(
                HttpStatusCode.Created,
                send.StatusCode);
        }

        // Bob sees the correct latest message.
        using var conversations =
            await TestApi.GetAuthorizedAsync(
                client,
                "/api/conversations",
                bob.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            conversations.StatusCode);

        var conversationJson =
            await ReadJsonAsync(conversations);

        var item = conversationJson
            .GetProperty("items")[0];

        Assert.Equal(
            "At 7 PM?",
            item.GetProperty("lastMessagePreview").GetString());

        Assert.Equal(
            alice.UserId,
            item.GetProperty("lastMessageSenderUserId")
                .GetGuid());

        Assert.Equal(
            2,
            item.GetProperty("unreadCount").GetInt32());

        // Total unread messages should be two.
        using var unread =
            await TestApi.GetAuthorizedAsync(
                client,
                "/api/conversations/unread-count",
                bob.AccessToken);

        var unreadJson = await ReadJsonAsync(unread);

        Assert.Equal(
            2,
            unreadJson.GetProperty("unreadCount").GetInt32());

        // Bob marks the conversation read.
        using var markConversationRead =
            await TestApi.PostAuthorizedAsync(
                client,
                $"/api/conversations/{conversationId}/read",
                bob.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            markConversationRead.StatusCode);

        using var afterRead =
            await TestApi.GetAuthorizedAsync(
                client,
                "/api/conversations/unread-count",
                bob.AccessToken);

        Assert.Equal(
            0,
            (await ReadJsonAsync(afterRead))
                .GetProperty("unreadCount")
                .GetInt32());

        // DM notifications remain unread independently.
        using var notifications =
            await TestApi.GetAuthorizedAsync(
                client,
                "/api/notifications",
                bob.AccessToken);

        var notificationList = await ReadJsonAsync(notifications);

        Assert.Equal(
            2,
            notificationList.GetProperty("totalCount")
                .GetInt64());

        // Mark one notification read.
        var notificationId = notificationList
            .GetProperty("items")[0]
            .GetProperty("id")
            .GetGuid();

        using var markOne = await TestApi.PostAuthorizedAsync(
            client,
            $"/api/notifications/{notificationId}/read",
            bob.AccessToken);

        Assert.Equal(
            HttpStatusCode.NoContent,
            markOne.StatusCode);

        // Open Bob's UserHub connection.
        await using var hub = new HubConnectionBuilder()
            .WithUrl(
                "https://localhost/hubs/user",
                options =>
                {
                    options.Transports =
                        HttpTransportType.LongPolling;

                    options.HttpMessageHandlerFactory =
                        _ => _factory.Server.CreateHandler();

                    options.AccessTokenProvider =
                        () => Task.FromResult<string?>(
                            bob.AccessToken);
                })
            .Build();

        var eventReceived =
            new TaskCompletionSource<JsonElement>(
                TaskCreationOptions.RunContinuationsAsynchronously);

        using var subscription = hub.On<JsonElement>(
            "UnreadCountsChanged",
            payload => eventReceived.TrySetResult(payload));

        await hub.StartAsync();

        // Mark the remaining notifications read.
        using var markAll = await TestApi.PostAuthorizedAsync(
            client,
            "/api/notifications/read-all",
            bob.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            markAll.StatusCode);

        // Confirm the realtime notification event arrived.
        var received = await eventReceived.Task.WaitAsync(
            TimeSpan.FromSeconds(15));

        Assert.Equal(
            0,
            received.GetProperty("notifications").GetInt32());

        await hub.StopAsync();
    }

    // STEP 1D: ACCEPT ONE INVITATION, CANCEL OTHERS

    [Fact]
    [Trait("Category", "Database")]
    public async Task AcceptInvite_CancelsOtherPendingInvites()
    {
        using var client = _factory.CreateApiClient();

        var host = await TestApi.RegisterAsync(client);
        var bob = await TestApi.RegisterAsync(client);
        var charlie = await TestApi.RegisterAsync(client);

        // Only friends may be invited.
        await BecomeFriendsAsync(client, host, bob);
        await BecomeFriendsAsync(client, host, charlie);

        var roomId = await CreateRoomAsync(client, host);

        // Invite both players to the same room.
        var bobInviteId =
            await InviteAsync(client, host, bob, roomId);

        var charlieInviteId =
            await InviteAsync(client, host, charlie, roomId);

        using var before = await TestApi.GetAuthorizedAsync(
            client,
            "/api/invites/sent",
            host.AccessToken);

        Assert.Equal(
            2,
            (await ReadJsonAsync(before))
                .GetProperty("totalCount")
                .GetInt64());

        // Bob accepts. The room starts its game.
        using var accept = await TestApi.PostAuthorizedAsync(
            client,
            $"/api/invites/{bobInviteId}/accept",
            bob.AccessToken);

        Assert.Equal(HttpStatusCode.OK, accept.StatusCode);

        // Host checks invitation history.
        using var after = await TestApi.GetAuthorizedAsync(
            client,
            "/api/invites/sent",
            host.AccessToken);

        var sent = (await ReadJsonAsync(after))
            .GetProperty("items");

        var bobInvite = sent.EnumerateArray().Single(x =>
            x.GetProperty("id").GetGuid() == bobInviteId);

        var charlieInvite = sent.EnumerateArray().Single(x =>
            x.GetProperty("id").GetGuid() == charlieInviteId);

        // Accepted = 1, Cancelled = 3
        Assert.Equal(
            1,
            bobInvite.GetProperty("status").GetInt32());

        Assert.Equal(
            3,
            charlieInvite.GetProperty("status").GetInt32());

        // Charlie can no longer accept.
        using var rejected = await TestApi.PostAuthorizedAsync(
            client,
            $"/api/invites/{charlieInviteId}/accept",
            charlie.AccessToken);

        Assert.Equal(
            HttpStatusCode.Conflict,
            rejected.StatusCode);

        // Charlie has no remaining pending invitations.
        using var received =
            await TestApi.GetAuthorizedAsync(
                client,
                "/api/invites/received",
                charlie.AccessToken);

        Assert.Equal(
            0,
            (await ReadJsonAsync(received)).GetArrayLength());
    }

    // STEP 1D: CLOSING A ROOM CANCELS INVITATIONS

    [Fact]
    [Trait("Category", "Database")]
    public async Task ClosingWaitingRoom_CancelsPendingInvites()
    {
        using var client = _factory.CreateApiClient();

        var host = await TestApi.RegisterAsync(client);
        var friend = await TestApi.RegisterAsync(client);

        await BecomeFriendsAsync(client, host, friend);

        var roomId = await CreateRoomAsync(client, host);
        var inviteId =
            await InviteAsync(client, host, friend, roomId);

        // Host leaves before the game starts.
        using var leave = await TestApi.PostAuthorizedAsync(
            client,
            $"/api/rooms/{roomId}/leave",
            host.AccessToken);

        Assert.Equal(
            HttpStatusCode.NoContent,
            leave.StatusCode);

        using var sent = await TestApi.GetAuthorizedAsync(
            client,
            "/api/invites/sent",
            host.AccessToken);

        var items = (await ReadJsonAsync(sent))
            .GetProperty("items");

        var invitation = items.EnumerateArray().Single(x =>
            x.GetProperty("id").GetGuid() == inviteId);

        Assert.Equal(
            3,
            invitation.GetProperty("status").GetInt32());
    }

    // TEST HELPERS

    private static async Task<JsonElement> ReadJsonAsync(
        HttpResponseMessage response)
    {
        using var document = JsonDocument.Parse(
            await response.Content.ReadAsStringAsync());

        return document.RootElement.Clone();
    }

    private static async Task BecomeFriendsAsync(
        HttpClient client,
        TestPlayer sender,
        TestPlayer receiver)
    {
        using var request = await TestApi.PostAuthorizedAsync(
            client,
            "/api/social/friend-requests",
            sender.AccessToken,
            new { receiverUserId = receiver.UserId });

        Assert.Equal(
            HttpStatusCode.Created,
            request.StatusCode);

        var json = await ReadJsonAsync(request);
        var requestId = json.GetProperty("requestId").GetGuid();

        using var accepted = await TestApi.PostAuthorizedAsync(
            client,
            $"/api/social/friend-requests/{requestId}/accept",
            receiver.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            accepted.StatusCode);
    }

    private static async Task<Guid> CreateRoomAsync(
        HttpClient client,
        TestPlayer host)
    {
        using var response = await TestApi.PostAuthorizedAsync(
            client,
            "/api/rooms",
            host.AccessToken,
            new
            {
                name = "Step 1 Integration Room",
                visibility = 0,
                allowSpectators = true
            });

        Assert.Equal(
            HttpStatusCode.Created,
            response.StatusCode);

        return (await ReadJsonAsync(response))
            .GetProperty("id")
            .GetGuid();
    }

    private static async Task<Guid> InviteAsync(
        HttpClient client,
        TestPlayer host,
        TestPlayer invitee,
        Guid roomId)
    {
        using var response = await TestApi.PostAuthorizedAsync(
            client,
            "/api/invites",
            host.AccessToken,
            new
            {
                roomId,
                inviteeUserId = invitee.UserId
            });

        Assert.Equal(
            HttpStatusCode.Created,
            response.StatusCode);

        return (await ReadJsonAsync(response))
            .GetProperty("id")
            .GetGuid();
    }
}
