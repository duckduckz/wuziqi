namespace CloudBoardArena.IntegrationTests.Games;

[Collection("CBA Database")]
public sealed class GameLifecycleTests
{
    private readonly CbaWebFactory _factory;

    public GameLifecycleTests(CbaWebFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task FiveInARow_SettlesEntireMatchOnce()
    {
        using var client = _factory.CreateApiClient();

        var alice = await TestApi.RegisterAsync(client);
        var bob = await TestApi.RegisterAsync(client);

        var (roomId, gameId) =
            await TestApi.CreateActiveGameAsync(
                client, alice, bob);

        // confirm alice is black and moves first.
        using (var initial = await TestApi.GetAuthorizedAsync(
            client,
            $"/api/games/{gameId}",
            alice.AccessToken))
        {
            Assert.Equal(HttpStatusCode.OK, initial.StatusCode);

            var game = await TestApi.ReadJsonAsync(initial);

            Assert.Equal(
                alice.UserId,
                game.GetProperty("blackPlayerId").GetGuid());
        }

        // black places five stones horizontally.white places harmless stones on another row.
        var moves = new[]
        {
            (alice, 7, 0),
            (bob,   8, 0),
            (alice, 7, 1),
            (bob,   8, 1),
            (alice, 7, 2),
            (bob,   8, 2),
            (alice, 7, 3),
            (bob,   8, 3),
            (alice, 7, 4)
        };

        foreach (var (player, row, column) in moves)
        {
            using var response = await TestApi.PostAuthorizedAsync(
                client,
                $"/api/games/{gameId}/moves",
                player.AccessToken,
                new { row, column });

            Assert.Equal(
                HttpStatusCode.Created,
                response.StatusCode);
        }

        // verify authoritative game state.
        using var gameResponse = await TestApi.GetAuthorizedAsync(
            client,
            $"/api/games/{gameId}",
            alice.AccessToken);

        var finishedGame =
            await TestApi.ReadJsonAsync(gameResponse);

        Assert.Equal(
            1, // GameStatus.Finished
            finishedGame.GetProperty("status").GetInt32());

        Assert.Equal(
            0, // GameResult.BlackWin
            finishedGame.GetProperty("result").GetInt32());

        Assert.Equal(
            alice.UserId,
            finishedGame.GetProperty("winnerUserId").GetGuid());

        Assert.Equal(
            9,
            finishedGame.GetProperty("lastMoveNumber").GetInt32());

        // verify room state.
        using var roomResponse = await TestApi.GetAuthorizedAsync(
            client,
            $"/api/rooms/{roomId}",
            alice.AccessToken);

        var room = await TestApi.ReadJsonAsync(roomResponse);

        Assert.Equal(
            2, // RoomStatus.Finished
            room.GetProperty("status").GetInt32());

        // verify player statistics.
        using var aliceStatsResponse = await client.GetAsync(
            $"/api/players/{alice.UserId}/stats");

        using var bobStatsResponse = await client.GetAsync(
            $"/api/players/{bob.UserId}/stats");

        var aliceStats =
            await TestApi.ReadJsonAsync(aliceStatsResponse);

        var bobStats =
            await TestApi.ReadJsonAsync(bobStatsResponse);

        Assert.Equal(
            1,
            aliceStats.GetProperty("gamesPlayed").GetInt32());

        Assert.Equal(
            1,
            aliceStats.GetProperty("wins").GetInt32());

        Assert.Equal(
            1,
            bobStats.GetProperty("gamesPlayed").GetInt32());

        Assert.Equal(
            1,
            bobStats.GetProperty("losses").GetInt32());

        // both players began at Elo 1200.with K=32, a win/loss changes them by 16.
        Assert.Equal(
            1216,
            aliceStats.GetProperty("rating").GetInt32());

        Assert.Equal(
            1184,
            bobStats.GetProperty("rating").GetInt32());

        // verify game history for both players.
        foreach (var player in new[] { alice, bob })
        {
            using var historyResponse = await client.GetAsync(
                $"/api/players/{player.UserId}/history");

            var history =
                await TestApi.ReadJsonAsync(historyResponse);

            Assert.Contains(
                history.GetProperty("items")
                    .EnumerateArray()
                    .Select(item =>
                        item.GetProperty("gameId").GetGuid()),
                id => id == gameId);
        }

        // finally verify actual PostgreSQL persistence.
        using var scope = _factory.Services.CreateScope();

        var db = scope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();

        Assert.Equal(
            9,
            await db.Moves.CountAsync(
                move => move.GameId == gameId));

        Assert.Equal(
            1,
            await db.Games.CountAsync(
                game => game.RoomId == roomId));
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task ConcurrentResign_OnlySettlesGameOnce()
    {
        using var client = _factory.CreateApiClient();

        var alice = await TestApi.RegisterAsync(client);
        var bob = await TestApi.RegisterAsync(client);

        var (_, gameId) = await TestApi.CreateActiveGameAsync(
            client, alice, bob);

        // bob sends two resignation requests concurrently.
        var responses = await Task.WhenAll(
            TestApi.PostAuthorizedAsync(
                client,
                $"/api/games/{gameId}/resign",
                bob.AccessToken),

            TestApi.PostAuthorizedAsync(
                client,
                $"/api/games/{gameId}/resign",
                bob.AccessToken));

        try
        {
            Assert.Single(
                responses,
                result => result.StatusCode == HttpStatusCode.OK);

            Assert.Single(
                responses,
                result => result.StatusCode == HttpStatusCode.Conflict);
        }
        finally
        {
            foreach (var response in responses)
            {
                response.Dispose();
            }
        }

        // statistics and Elo will updated once only.
        using var aliceResponse = await client.GetAsync(
            $"/api/players/{alice.UserId}/stats");

        using var bobResponse = await client.GetAsync(
            $"/api/players/{bob.UserId}/stats");

        var aliceStats = await TestApi.ReadJsonAsync(aliceResponse);
        var bobStats = await TestApi.ReadJsonAsync(bobResponse);

        Assert.Equal(
            1,
            aliceStats.GetProperty("gamesPlayed").GetInt32());

        Assert.Equal(
            1,
            bobStats.GetProperty("gamesPlayed").GetInt32());

        Assert.Equal(
            1216,
            aliceStats.GetProperty("rating").GetInt32());

        Assert.Equal(
            1184,
            bobStats.GetProperty("rating").GetInt32());
    }
}