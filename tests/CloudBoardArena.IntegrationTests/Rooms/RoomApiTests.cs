
using System.Net;
using System.Text.Json;
using CloudBoardArena.IntegrationTests.Infrastructure;
using Microsoft.AspNetCore.Http.Connections;
using Microsoft.AspNetCore.SignalR.Client;
using Xunit;

namespace CloudBoardArena.IntegrationTests.Rooms;

[Collection("CBA Database")]
public sealed class RoomApiTests
{
    private readonly CbaWebFactory _factory;

    public RoomApiTests(CbaWebFactory factory)
    {
        _factory = factory;
    }

    // TEST 1 Waiting room returns zero spectators.

    [Fact]
    [Trait("Category", "Database")]
    public async Task PublicWaitingRoom_ReturnsZeroSpectators()
    {
        using var client = _factory.CreateApiClient();

        var host = await TestApi.RegisterAsync(client);

        var roomId = await CreateRoomAsync(
            client,
            host,
            visibility: 0,
            allowSpectators: true);

        using var response = await client.GetAsync(
            $"/api/rooms/{roomId}");

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);

        using var json = JsonDocument.Parse(
            await response.Content.ReadAsStringAsync());

        var room = json.RootElement;

        Assert.Equal(
            0,
            room.GetProperty("spectatorCount").GetInt32());

        Assert.Equal(
            1,
            room.GetProperty("playerCount").GetInt32());

        Assert.Equal(
            JsonValueKind.Null,
            room.GetProperty("gameId").ValueKind);
    }

    // TEST 2 REST reflects live spectator changes.

    [Fact]
    [Trait("Category", "Database")]
    public async Task RoomList_TracksSpectatorJoinAndLeave()
    {
        using var client = _factory.CreateApiClient();

        var alice = await TestApi.RegisterAsync(client);
        var bob = await TestApi.RegisterAsync(client);
        var spectator = await TestApi.RegisterAsync(client);

        var (roomId, gameId) =
            await TestApi.CreateActiveGameAsync(
                client,
                alice,
                bob);

        await using var connection =
            CreateGameConnection(spectator.AccessToken);

        await connection.StartAsync();

        // Initially, no spectators.
        await AssertSpectatorCountAsync(
            client,
            roomId,
            gameId,
            expectedCount: 0);

        // Join as a spectator through the real Hub.
        await connection.InvokeAsync(
            "JoinGame",
            gameId);

        await AssertSpectatorCountAsync(
            client,
            roomId,
            gameId,
            expectedCount: 1);

        // Leave through the Hub.
        await connection.InvokeAsync(
            "LeaveGame",
            gameId);

        await AssertSpectatorCountAsync(
            client,
            roomId,
            gameId,
            expectedCount: 0);

        await connection.StopAsync();
    }

  
    // TEST 3: privateroom access and invitation.
    [Fact]
    [Trait("Category", "Database")]
    public async Task PrivateRoom_OnlyExposesDetailsToAuthorizedUsers()
    {
        using var client = _factory.CreateApiClient();

        var host = await TestApi.RegisterAsync(client);
        var invitee = await TestApi.RegisterAsync(client);
        var outsider = await TestApi.RegisterAsync(client);

        var roomId = await CreateRoomAsync(
            client,
            host,
            visibility: 1,
            allowSpectators: false,
            password: "PrivateTest123!");

        // locked room appears in the private-room list.
        using (var listResponse = await client.GetAsync(
            "/api/rooms?status=0&visibility=1&page=1&pageSize=100"))
        {
            Assert.Equal(
                HttpStatusCode.OK,
                listResponse.StatusCode);

            using var listJson = JsonDocument.Parse(
                await listResponse.Content.ReadAsStringAsync());

            var room = listJson.RootElement
                .GetProperty("items")
                .EnumerateArray()
                .Single(item =>
                    item.GetProperty("roomId").GetGuid()
                    == roomId);

            Assert.True(
                room.GetProperty("hasPassword").GetBoolean());

            Assert.Equal(
                JsonValueKind.Null,
                room.GetProperty("gameId").ValueKind);
        }

        // anonymous users cannot retrieve private-room details.
        using (var anonymous = await client.GetAsync(
            $"/api/rooms/{roomId}"))
        {
            Assert.Equal(
                HttpStatusCode.Unauthorized,
                anonymous.StatusCode);
        }

        // unrelated logged-in player is also denied.
        using (var denied = await TestApi.GetAuthorizedAsync(
            client,
            $"/api/rooms/{roomId}",
            outsider.AccessToken))
        {
            Assert.Equal(
                HttpStatusCode.Forbidden,
                denied.StatusCode);
        }

        // host can view the room.
        using (var allowed = await TestApi.GetAuthorizedAsync(
            client,
            $"/api/rooms/{roomId}",
            host.AccessToken))
        {
            Assert.Equal(
                HttpStatusCode.OK,
                allowed.StatusCode);
        }

        // host and invitee become friends.
        using var request = await TestApi.PostAuthorizedAsync(
            client,
            "/api/social/friend-requests",
            host.AccessToken,
            new { receiverUserId = invitee.UserId });

        Assert.Equal(
            HttpStatusCode.Created,
            request.StatusCode);

        using var requestJson = JsonDocument.Parse(
            await request.Content.ReadAsStringAsync());

        var requestId = requestJson.RootElement
            .GetProperty("requestId").GetGuid();

        using var accepted = await TestApi.PostAuthorizedAsync(
            client,
            $"/api/social/friend-requests/{requestId}/accept",
            invitee.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            accepted.StatusCode);

        // host invites their friend to the private room.
        using var invitation = await TestApi.PostAuthorizedAsync(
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
            invitation.StatusCode);

        using var invitationJson = JsonDocument.Parse(
            await invitation.Content.ReadAsStringAsync());

        var inviteId = invitationJson.RootElement
            .GetProperty("id").GetGuid();

        // valid pending invite grants read access.
        using (var invitedView = await TestApi.GetAuthorizedAsync(
            client,
            $"/api/rooms/{roomId}",
            invitee.AccessToken))
        {
            Assert.Equal(
                HttpStatusCode.OK,
                invitedView.StatusCode);
        }

        // invitation acceptance grants an actual room seat.
        using var join = await TestApi.PostAuthorizedAsync(
            client,
            $"/api/invites/{inviteId}/accept",
            invitee.AccessToken);

        Assert.Equal(HttpStatusCode.OK, join.StatusCode);

        // newly joined player still has access.
        using var memberView = await TestApi.GetAuthorizedAsync(
            client,
            $"/api/rooms/{roomId}",
            invitee.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            memberView.StatusCode);
    }

 
    // Helpers
    private async Task<Guid> CreateRoomAsync(
        HttpClient client,
        TestPlayer host,
        int visibility,
        bool allowSpectators,
        string? password = null)
    {
        using var response = await TestApi.PostAuthorizedAsync(
            client,
            "/api/rooms",
            host.AccessToken,
            new
            {
                name = "Room-" + Guid.NewGuid().ToString("N")[..10],
                visibility,
                allowSpectators,
                password
            });

        Assert.Equal(
            HttpStatusCode.Created,
            response.StatusCode);

        using var json = JsonDocument.Parse(
            await response.Content.ReadAsStringAsync());

        return json.RootElement
            .GetProperty("id")
            .GetGuid();
    }

    private HubConnection CreateGameConnection(
        string token)
    {
        return new HubConnectionBuilder()
            .WithUrl(
                "https://localhost/hubs/game",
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

    private static async Task AssertSpectatorCountAsync(
        HttpClient client,
        Guid roomId,
        Guid gameId,
        int expectedCount)
    {
        // check detailed room endpoint.
        using var detailsResponse = await client.GetAsync(
            $"/api/rooms/{roomId}");

        Assert.Equal(
            HttpStatusCode.OK,
            detailsResponse.StatusCode);

        using var detailsJson = JsonDocument.Parse(
            await detailsResponse.Content.ReadAsStringAsync());

        Assert.Equal(
            expectedCount,
            detailsJson.RootElement
                .GetProperty("spectatorCount")
                .GetInt32());

        // to verify initial lobby list endpoint.
        using var listResponse = await client.GetAsync(
            "/api/rooms?status=1&visibility=0&page=1&pageSize=100");

        Assert.Equal(
            HttpStatusCode.OK,
            listResponse.StatusCode);

        using var listJson = JsonDocument.Parse(
            await listResponse.Content.ReadAsStringAsync());

        var room = listJson.RootElement
            .GetProperty("items")
            .EnumerateArray()
            .Single(item =>
                item.GetProperty("roomId").GetGuid()
                == roomId);

        Assert.Equal(
            gameId,
            room.GetProperty("gameId").GetGuid());

        Assert.Equal(
            expectedCount,
            room.GetProperty("spectatorCount").GetInt32());
    }
}
