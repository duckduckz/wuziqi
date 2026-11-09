namespace CloudBoardArena.IntegrationTests.Rooms;

[Collection("CBA Database")]
public sealed class RoomStartApiTests
{
    private readonly CbaWebFactory _factory;

    public RoomStartApiTests(CbaWebFactory factory)
    {
        _factory = factory;
    }

    // test 1: only the host starts a full room
    [Fact]
    [Trait("Category", "Database")]
    public async Task HostStartsGame_OnlyAfterGuestJoins()
    {
        using var client = _factory.CreateApiClient();

        var host = await TestApi.RegisterAsync(client);
        var guest = await TestApi.RegisterAsync(client);

        var roomId = await CreateRoomAsync(
            client,
            host);



        // host cannot start while alone
        using (var tooEarly =
            await TestApi.PostAuthorizedAsync(
                client,
                $"/api/rooms/{roomId}/start",
                host.AccessToken))
        {
            Assert.Equal(
                HttpStatusCode.Conflict,
                tooEarly.StatusCode);
        }

        // guest joins
        using var join = await TestApi.PostAuthorizedAsync(
            client,
            $"/api/rooms/{roomId}/join",
            guest.AccessToken,
            new { });

        Assert.Equal(
            HttpStatusCode.OK,
            join.StatusCode);

        var waiting = await TestApi.ReadJsonAsync(join);

        Assert.Equal(
            0,
            waiting.GetProperty("status").GetInt32());

        Assert.Equal(
            2,
            waiting.GetProperty("playerCount").GetInt32());

        Assert.Equal(
            JsonValueKind.Null,
            waiting.GetProperty("gameId").ValueKind);

        // guest is not allowed to start
        using (var forbidden =
            await TestApi.PostAuthorizedAsync(
                client,
                $"/api/rooms/{roomId}/start",
                guest.AccessToken))
        {
            Assert.Equal(
                HttpStatusCode.Forbidden,
                forbidden.StatusCode);
        }

        // confirm no game was created by joining
        using (var scope = _factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider
                .GetRequiredService<ApplicationDbContext>();

            Assert.Equal(
                0,
                await db.Games.CountAsync(
                    game => game.RoomId == roomId));
        }

        // host clicks start
        using var start = await TestApi.PostAuthorizedAsync(
            client,
            $"/api/rooms/{roomId}/start",
            host.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            start.StatusCode);

        var started = await TestApi.ReadJsonAsync(start);

        Assert.Equal(
            1,
            started.GetProperty("status").GetInt32());

        Assert.Equal(
            2,
            started.GetProperty("playerCount").GetInt32());

        var gameId = started
            .GetProperty("gameId")
            .GetGuid();

        Assert.NotEqual(Guid.Empty, gameId);

        // host is black and the guest is white
        using var gameResponse =
            await TestApi.GetAuthorizedAsync(
                client,
                $"/api/games/{gameId}",
                host.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            gameResponse.StatusCode);

        var gameDetails =
            await TestApi.ReadJsonAsync(gameResponse);

        Assert.Equal(
            host.UserId,
            gameDetails.GetProperty("blackPlayerId").GetGuid());

        Assert.Equal(
            guest.UserId,
            gameDetails.GetProperty("whitePlayerId").GetGuid());

        // starting a game twice must fail
        using var duplicate =
            await TestApi.PostAuthorizedAsync(
                client,
                $"/api/rooms/{roomId}/start",
                host.AccessToken);

        Assert.Equal(
            HttpStatusCode.Conflict,
            duplicate.StatusCode);

        // only one game was stored
        using var verifyScope =
            _factory.Services.CreateScope();

        var verifyDb = verifyScope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();

        Assert.Equal(
            1,
            await verifyDb.Games.CountAsync(
                game => game.RoomId == roomId));
    }

    // test 2: the guest may leave before the game starts
    [Fact]
    [Trait("Category", "Database")]
    public async Task GuestLeaves_RoomReturnsToOnePlayer()
    {
        using var client = _factory.CreateApiClient();

        var host = await TestApi.RegisterAsync(client);
        var guest = await TestApi.RegisterAsync(client);

        var roomId = await CreateRoomAsync(
            client,
            host);

        using (var join =
            await TestApi.PostAuthorizedAsync(
                client,
                $"/api/rooms/{roomId}/join",
                guest.AccessToken,
                new { }))
        {
            Assert.Equal(
                HttpStatusCode.OK,
                join.StatusCode);
        }

        // guest leaves before host clicks start
        using var leave = await TestApi.PostAuthorizedAsync(
            client,
            $"/api/rooms/{roomId}/leave",
            guest.AccessToken);

        Assert.Equal(
            HttpStatusCode.NoContent,
            leave.StatusCode);

        using var roomResponse =
            await TestApi.GetAuthorizedAsync(
                client,
                $"/api/rooms/{roomId}",
                host.AccessToken);

        var room = await TestApi.ReadJsonAsync(
            roomResponse);

        Assert.Equal(
            0,
            room.GetProperty("status").GetInt32());

        Assert.Equal(
            1,
            room.GetProperty("playerCount").GetInt32());

        Assert.Equal(
            JsonValueKind.Null,
            room.GetProperty("gameId").ValueKind);

        // host cannot start with one player
        using var start = await TestApi.PostAuthorizedAsync(
            client,
            $"/api/rooms/{roomId}/start",
            host.AccessToken);

        Assert.Equal(
            HttpStatusCode.Conflict,
            start.StatusCode);
    }

    // test 3: closing a full waiting room releases both users
    [Fact]
    [Trait("Category", "Database")]
    public async Task HostClosesWaitingRoom_ReleasesBothPlayers()
    {
        using var client = _factory.CreateApiClient();

        var host = await TestApi.RegisterAsync(client);
        var guest = await TestApi.RegisterAsync(client);

        var roomId = await CreateRoomAsync(
            client,
            host);

        using (var join =
            await TestApi.PostAuthorizedAsync(
                client,
                $"/api/rooms/{roomId}/join",
                guest.AccessToken,
                new { }))
        {
            Assert.Equal(
                HttpStatusCode.OK,
                join.StatusCode);
        }

        // host closes room before the game starts
        using var leave = await TestApi.PostAuthorizedAsync(
            client,
            $"/api/rooms/{roomId}/leave",
            host.AccessToken);

        Assert.Equal(
            HttpStatusCode.NoContent,
            leave.StatusCode);

        // the room must be closed
        using var roomResponse =
            await TestApi.GetAuthorizedAsync(
                client,
                $"/api/rooms/{roomId}",
                host.AccessToken);

        var room = await TestApi.ReadJsonAsync(
            roomResponse);

        Assert.Equal(
            3,
            room.GetProperty("status").GetInt32());

        Assert.Equal(
            0,
            room.GetProperty("playerCount").GetInt32());

        // both memberships must have ended
        using (var scope = _factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider
                .GetRequiredService<ApplicationDbContext>();

            Assert.Equal(
                0,
                await db.RoomPlayers.CountAsync(player =>
                    player.RoomId == roomId
                    && player.LeftAt == null));

            Assert.Equal(
                0,
                await db.Games.CountAsync(game =>
                    game.RoomId == roomId));
        }

        // the guest can now create another room
        var guestRoomId = await CreateRoomAsync(
            client,
            guest);

        Assert.NotEqual(
            roomId,
            guestRoomId);

        // the host can also create another room
        var hostRoomId = await CreateRoomAsync(
            client,
            host);

        Assert.NotEqual(
            roomId,
            hostRoomId);
    }

    // test 4: concurrent start requests create only one game
    [Fact]
    [Trait("Category", "Database")]
    public async Task ConcurrentStart_CreatesExactlyOneGame()
    {
        using var client = _factory.CreateApiClient();

        var host = await TestApi.RegisterAsync(client);
        var guest = await TestApi.RegisterAsync(client);

        var roomId = await CreateRoomAsync(
            client,
            host);

        using (var join =
            await TestApi.PostAuthorizedAsync(
                client,
                $"/api/rooms/{roomId}/join",
                guest.AccessToken,
                new { }))
        {
            Assert.Equal(
                HttpStatusCode.OK,
                join.StatusCode);
        }

        // simulate two start clicks at nearly the same time
        var responses = await Task.WhenAll(
            TestApi.PostAuthorizedAsync(
                client,
                $"/api/rooms/{roomId}/start",
                host.AccessToken),

            TestApi.PostAuthorizedAsync(
                client,
                $"/api/rooms/{roomId}/start",
                host.AccessToken));

        try
        {
            Assert.Single(
                responses,
                response =>
                    response.StatusCode == HttpStatusCode.OK);

            Assert.Single(
                responses,
                response =>
                    response.StatusCode == HttpStatusCode.Conflict);
        }
        finally
        {
            foreach (var response in responses)
            {
                response.Dispose();
            }
        }

        using var scope = _factory.Services.CreateScope();

        var db = scope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();

        Assert.Equal(
            1,
            await db.Games.CountAsync(game =>
                game.RoomId == roomId));

        Assert.Equal(
            2,
            await db.RoomPlayers.CountAsync(player =>
                player.RoomId == roomId
                && player.LeftAt == null));
    }

    // test 5: accepting an invitation does not start the game
    [Fact]
    [Trait("Category", "Database")]
    public async Task AcceptedInvite_WaitsForHostToStart()
    {
        using var client = _factory.CreateApiClient();

        var host = await TestApi.RegisterAsync(client);
        var guest = await TestApi.RegisterAsync(client);

        // invitations are friends-only
        await TestApi.BecomeFriendsAsync(
            client,
            host,
            guest);

        var roomId = await CreateRoomAsync(
            client,
            host);

        using var invite = await TestApi.PostAuthorizedAsync(
            client,
            "/api/invites",
            host.AccessToken,
            new
            {
                roomId,
                inviteeUserId = guest.UserId
            });

        Assert.Equal(
            HttpStatusCode.Created,
            invite.StatusCode);

        var invitation = await TestApi.ReadJsonAsync(invite);

        var inviteId = invitation
            .GetProperty("id")
            .GetGuid();

        // guest accepts the invitation
        using var accept = await TestApi.PostAuthorizedAsync(
            client,
            $"/api/invites/{inviteId}/accept",
            guest.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            accept.StatusCode);

        var accepted = await TestApi.ReadJsonAsync(accept);

        // no game exists yet
        Assert.Equal(
            JsonValueKind.Null,
            accepted.GetProperty("gameId").ValueKind);

        using var roomResponse =
            await TestApi.GetAuthorizedAsync(
                client,
                $"/api/rooms/{roomId}",
                host.AccessToken);

        var waiting = await TestApi.ReadJsonAsync(
            roomResponse);

        Assert.Equal(
            0,
            waiting.GetProperty("status").GetInt32());

        Assert.Equal(
            2,
            waiting.GetProperty("playerCount").GetInt32());

        // the host manually starts the game
        using var start = await TestApi.PostAuthorizedAsync(
            client,
            $"/api/rooms/{roomId}/start",
            host.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            start.StatusCode);

        var started = await TestApi.ReadJsonAsync(start);

        Assert.Equal(
            1,
            started.GetProperty("status").GetInt32());

        Assert.NotEqual(
            Guid.Empty,
            started.GetProperty("gameId").GetGuid());
    }

    // helper function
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
                name = "Manual start test",
                visibility = 0,
                allowSpectators = true
            });

        Assert.Equal(
            HttpStatusCode.Created,
            response.StatusCode);

        var created = await TestApi.ReadJsonAsync(
            response);

        return created.GetProperty("id").GetGuid();
    }
}