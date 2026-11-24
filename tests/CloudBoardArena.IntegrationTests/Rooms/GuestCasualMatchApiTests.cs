namespace CloudBoardArena.IntegrationTests.Rooms;

[Collection("CBA Database")]
public sealed class GuestCasualMatchApiTests
{
    private readonly CbaWebFactory _factory;

    public GuestCasualMatchApiTests(
        CbaWebFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task GuestJoinsRoom_GameIsCasual_NoRatingChange()
    {
        using var client =
            _factory.CreateApiClient();

        // 1. create a registered host.
        var host = await TestApi.RegisterAsync(client);

        // 2. create a guest without registration.
        using var guestResponse =
            await client.PostAsync(
                "/api/auth/guest",
                content: null);

        Assert.Equal(
            HttpStatusCode.Created,
            guestResponse.StatusCode);

        var guestJson =
            await TestApi.ReadJsonAsync(
                guestResponse);

        var guestId = guestJson
            .GetProperty("user")
            .GetProperty("id")
            .GetGuid();

        var guestToken = guestJson
            .GetProperty("accessToken")
            .GetString()!;

        // 3. host creates a room.
        using var createRoom =
            await TestApi.PostAuthorizedAsync(
                client,
                "/api/rooms",
                host.AccessToken,
                new
                {
                    name = "Casual test room",
                    visibility = 0,
                    allowSpectators = true
                });

        Assert.Equal(
            HttpStatusCode.Created,
            createRoom.StatusCode);

        var created =
            await TestApi.ReadJsonAsync(
                createRoom);

        var roomId = created
            .GetProperty("id")
            .GetGuid();

        // 4. guest joins the existing room.
        using var join =
            await TestApi.PostAuthorizedAsync(
                client,
                $"/api/rooms/{roomId}/join",
                guestToken,
                new { });

        Assert.Equal(
            HttpStatusCode.OK,
            join.StatusCode);

        var joined =
            await TestApi.ReadJsonAsync(join);

        Assert.Equal(
            2,
            joined.GetProperty("playerCount")
                .GetInt32());

        // 5. guest can retrieve its current room.
        using var currentRoom =
            await TestApi.GetAuthorizedAsync(
                client,
                "/api/rooms/current",
                guestToken);

        Assert.Equal(
            HttpStatusCode.OK,
            currentRoom.StatusCode);

        var current =
            await TestApi.ReadJsonAsync(
                currentRoom);

        Assert.Equal(
            roomId,
            current.GetProperty("roomId")
                .GetGuid());

        // 6. host starts the match.
        using var start =
            await TestApi.PostAuthorizedAsync(
                client,
                $"/api/rooms/{roomId}/start",
                host.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            start.StatusCode);

        var started =
            await TestApi.ReadJsonAsync(start);

        var gameId = started
            .GetProperty("gameId")
            .GetGuid();

        // 7. guest can access the game.
        using var gameResponse =
            await TestApi.GetAuthorizedAsync(
                client,
                $"/api/games/{gameId}",
                guestToken);

        Assert.Equal(
            HttpStatusCode.OK,
            gameResponse.StatusCode);

        var game =
            await TestApi.ReadJsonAsync(
                gameResponse);

        Assert.True(
            game.GetProperty("isCasual")
                .GetBoolean());

        Assert.Equal(
            guestId,
            game.GetProperty("whitePlayerId")
                .GetGuid());

        // 8. guest resigns; game must finish.
        using var resign =
            await TestApi.PostAuthorizedAsync(
                client,
                $"/api/games/{gameId}/resign",
                guestToken);

        Assert.Equal(
            HttpStatusCode.OK,
            resign.StatusCode);


        using (var scope =
            _factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider
                .GetRequiredService<ApplicationDbContext>();

            var savedGame = await db.Games
                .AsNoTracking()
                .SingleAsync(x => x.Id == gameId);

            Assert.True(savedGame.IsCasual);
            Assert.NotNull(savedGame.FinishedAt);

            var stats = await db.PlayerStats
                .AsNoTracking()
                .SingleAsync(x =>
                    x.UserId == host.UserId);

            Assert.Equal(0, stats.GamesPlayed);

            var ratingHistoryCount =
                await db.PlayerRatingHistories
                    .CountAsync(x =>
                        x.GameId == gameId);

            Assert.Equal(
                0,
                ratingHistoryCount);
        }

        // 10. casual game is excluded from history.
        using var historyResponse =
            await TestApi.GetAuthorizedAsync(
                client,
                $"/api/players/{host.UserId}/history",
                host.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            historyResponse.StatusCode);

        var history =
            await TestApi.ReadJsonAsync(
                historyResponse);

        Assert.Equal(
            0,
            history.GetProperty("totalCount")
                .GetInt64());

        // 11. guest still cannot create private chats.
        using var privateMessage =
            await TestApi.PostAuthorizedAsync(
                client,
                "/api/conversations",
                guestToken,
                new
                {
                    otherUserId = host.UserId
                });

        Assert.Equal(
            HttpStatusCode.Forbidden,
            privateMessage.StatusCode);

        // 12. guest cannot send room messages.
        using var roomChat =
            await TestApi.PostAuthorizedAsync(
                client,
                $"/api/rooms/{roomId}/messages",
                guestToken,
                new
                {
                    content = "This must be forbidden."
                });

        Assert.Equal(
            HttpStatusCode.Forbidden,
            roomChat.StatusCode);
    }
}