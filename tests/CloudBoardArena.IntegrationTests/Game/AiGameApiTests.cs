using CloudBoardArena.Domain.Games;

namespace CloudBoardArena.IntegrationTests.Games;

[Collection("CBA Database")]
public sealed class AiGameApiTests
{
    private readonly CbaWebFactory _factory;

    public AiGameApiTests(CbaWebFactory factory)
    {
        _factory = factory;
    }

    // ---------------------------------------------
    // 1. Create a match and retrieve it
    // ---------------------------------------------

    [Fact]
    [Trait("Category", "Database")]
    public async Task CreateAiGame_StartsWithEmptyBoard()
    {
        using var client = _factory.CreateApiClient();

        var player = await TestApi.RegisterAsync(client);

        var gameId = await CreateGameAsync(
            client, player, difficulty: 1);

        var game = await ReadGameAsync(
            client, player, gameId);

        Assert.Equal(
            gameId,
            game.GetProperty("id").GetGuid());

        Assert.Equal(
            player.UserId,
            game.GetProperty("userId").GetGuid());

        Assert.Equal(
            1,
            game.GetProperty("difficulty").GetInt32());

        Assert.Equal(
            0,
            game.GetProperty("status").GetInt32());

        Assert.Equal(
            0,
            game.GetProperty("lastMoveNumber").GetInt32());

        Assert.Empty(
            game.GetProperty("moves").EnumerateArray());

        // AI match is also present in the recent list.
        using var listResponse =
            await TestApi.GetAuthorizedAsync(
                client,
                "/api/ai-games",
                player.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            listResponse.StatusCode);

        var list = await TestApi.ReadJsonAsync(
            listResponse);

        Assert.Contains(
            list.EnumerateArray(),
            x => x.GetProperty("id").GetGuid() == gameId);
    }

    // ---------------------------------------------
    // 2. Human move receives one AI reply
    // ---------------------------------------------

    [Fact]
    [Trait("Category", "Database")]
    public async Task HumanMove_ProducesBotMoveAndPersists()
    {
        using var client = _factory.CreateApiClient();

        var player = await TestApi.RegisterAsync(client);

        var gameId = await CreateGameAsync(
            client, player, difficulty: 1);

        using var response = await TestApi.PostAuthorizedAsync(
            client,
            $"/api/ai-games/{gameId}/moves",
            player.AccessToken,
            new
            {
                row = 7,
                column = 7,
                expectedMoveNumber = 0
            });

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);

        var game = await TestApi.ReadJsonAsync(response);

        Assert.Equal(
            2,
            game.GetProperty("lastMoveNumber").GetInt32());

        var moves = game.GetProperty("moves")
            .EnumerateArray()
            .ToArray();

        Assert.Equal(2, moves.Length);

        // Human moves first.
        Assert.Equal(
            1,
            moves[0].GetProperty("moveNumber").GetInt32());

        Assert.False(
            moves[0].GetProperty("isBot").GetBoolean());

        Assert.Equal(
            7,
            moves[0].GetProperty("row").GetInt32());

        Assert.Equal(
            7,
            moves[0].GetProperty("column").GetInt32());

        // AI moves second.
        Assert.Equal(
            2,
            moves[1].GetProperty("moveNumber").GetInt32());

        Assert.True(
            moves[1].GetProperty("isBot").GetBoolean());

        // Both moves must occupy different cells.
        Assert.False(
            moves[1].GetProperty("row").GetInt32() == 7
            && moves[1].GetProperty("column").GetInt32() == 7);

        // Reload from PostgreSQL.
        using var scope = _factory.Services.CreateScope();

        var db = scope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();

        Assert.Equal(
            2,
            await db.AiMoves.CountAsync(
                x => x.AiMatchId == gameId));

        var stored = await db.AiMatches
            .AsNoTracking()
            .SingleAsync(x => x.Id == gameId);

        Assert.Equal(2, stored.LastMoveNumber);
        Assert.Equal(GameStatus.Active, stored.Status);
    }

    // ---------------------------------------------
    // 3. Prevent outdated and duplicate moves
    // ---------------------------------------------

    [Fact]
    [Trait("Category", "Database")]
    public async Task DuplicateMove_ReturnsConflict()
    {
        using var client = _factory.CreateApiClient();

        var player = await TestApi.RegisterAsync(client);

        var gameId = await CreateGameAsync(
            client, player);

        using var first = await PostMoveAsync(
            client, player, gameId, 7, 7, 0);

        Assert.Equal(
            HttpStatusCode.OK,
            first.StatusCode);

        // Reuse the stale move number.
        using var stale = await PostMoveAsync(
            client, player, gameId, 8, 8, 0);

        Assert.Equal(
            HttpStatusCode.Conflict,
            stale.StatusCode);

        // The same occupied cell is also rejected
        // when the expected move count is correct.
        using var occupied = await PostMoveAsync(
            client, player, gameId, 7, 7, 2);

        Assert.Equal(
            HttpStatusCode.Conflict,
            occupied.StatusCode);

        using var scope = _factory.Services.CreateScope();

        var db = scope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();

        Assert.Equal(
            2,
            await db.AiMoves.CountAsync(
                x => x.AiMatchId == gameId));
    }

    // ---------------------------------------------
    // 4. Concurrent requests cannot both succeed
    // ---------------------------------------------

    [Fact]
    [Trait("Category", "Database")]
    public async Task ConcurrentMoves_OnlyOneSucceeds()
    {
        using var client = _factory.CreateApiClient();

        var player = await TestApi.RegisterAsync(client);

        var gameId = await CreateGameAsync(
            client, player);

        var responses = await Task.WhenAll(
            PostMoveAsync(
                client, player, gameId, 7, 7, 0),

            PostMoveAsync(
                client, player, gameId, 7, 7, 0));

        try
        {
            Assert.Single(
                responses,
                x => x.StatusCode == HttpStatusCode.OK);

            Assert.Single(
                responses,
                x => x.StatusCode == HttpStatusCode.Conflict);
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

        // Not four moves!
        Assert.Equal(
            2,
            await db.AiMoves.CountAsync(
                x => x.AiMatchId == gameId));

        var game = await db.AiMatches
            .AsNoTracking()
            .SingleAsync(x => x.Id == gameId);

        Assert.Equal(2, game.LastMoveNumber);
    }

    // ---------------------------------------------
    // 5. One player cannot access another AI match
    // ---------------------------------------------

    [Fact]
    [Trait("Category", "Database")]
    public async Task OtherPlayer_CannotAccessAiMatch()
    {
        using var client = _factory.CreateApiClient();

        var alice = await TestApi.RegisterAsync(client);
        var bob = await TestApi.RegisterAsync(client);

        var gameId = await CreateGameAsync(
            client, alice);

        using var get = await TestApi.GetAuthorizedAsync(
            client,
            $"/api/ai-games/{gameId}",
            bob.AccessToken);

        Assert.Equal(
            HttpStatusCode.Forbidden,
            get.StatusCode);

        using var move = await PostMoveAsync(
            client,
            bob,
            gameId,
            7,
            7,
            0);

        Assert.Equal(
            HttpStatusCode.Forbidden,
            move.StatusCode);

        using var list = await TestApi.GetAuthorizedAsync(
            client,
            "/api/ai-games",
            bob.AccessToken);

        var items = await TestApi.ReadJsonAsync(list);

        Assert.DoesNotContain(
            items.EnumerateArray(),
            x => x.GetProperty("id").GetGuid() == gameId);
    }

    // ---------------------------------------------
    // 6. AI games do not affect human Elo or stats
    // ---------------------------------------------

    [Fact]
    [Trait("Category", "Database")]
    public async Task AiMatch_DoesNotUpdateRankedStatistics()
    {
        using var client = _factory.CreateApiClient();

        var player = await TestApi.RegisterAsync(client);

        var gameId = await CreateGameAsync(
            client, player);

        using (var move = await PostMoveAsync(
            client, player, gameId, 7, 7, 0))
        {
            Assert.Equal(
                HttpStatusCode.OK,
                move.StatusCode);
        }

        using var resign = await TestApi.PostAuthorizedAsync(
            client,
            $"/api/ai-games/{gameId}/resign",
            player.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            resign.StatusCode);

        var result = await TestApi.ReadJsonAsync(resign);

        Assert.Equal(
            1, // Finished
            result.GetProperty("status").GetInt32());

        Assert.Equal(
            3, // PlayerResigned
            result.GetProperty("result").GetInt32());

        // AI game is finished, but the ranked
        // stats and Elo remain unchanged.
        using var scope = _factory.Services.CreateScope();

        var db = scope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();

        var stats = await db.PlayerStats
            .AsNoTracking()
            .SingleAsync(x => x.UserId == player.UserId);

        var rating = await db.PlayerRatings
            .AsNoTracking()
            .SingleAsync(x => x.UserId == player.UserId);

        Assert.Equal(0, stats.GamesPlayed);
        Assert.Equal(0, stats.Wins);
        Assert.Equal(0, stats.Losses);
        Assert.Equal(0, stats.Draws);

        Assert.Equal(1200, rating.Rating);

        Assert.Equal(
            0,
            await db.PlayerRatingHistories
                .CountAsync(x => x.UserId == player.UserId));
    }

    // ---------------------------------------------
    // 7. Finished AI matches reject further moves
    // ---------------------------------------------

    [Fact]
    [Trait("Category", "Database")]
    public async Task FinishedAiMatch_RejectsFurtherMoves()
    {
        using var client = _factory.CreateApiClient();

        var player = await TestApi.RegisterAsync(client);

        var gameId = await CreateGameAsync(
            client, player);

        using var resign = await TestApi.PostAuthorizedAsync(
            client,
            $"/api/ai-games/{gameId}/resign",
            player.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            resign.StatusCode);

        using var move = await PostMoveAsync(
            client, player, gameId, 7, 7, 0);

        Assert.Equal(
            HttpStatusCode.Conflict,
            move.StatusCode);
    }

    // ---------------------------------------------
    // 8. Invalid difficulty is rejected
    // ---------------------------------------------

    [Fact]
    [Trait("Category", "Database")]
    public async Task InvalidDifficulty_ReturnsBadRequest()
    {
        using var client = _factory.CreateApiClient();

        var player = await TestApi.RegisterAsync(client);

        using var response = await TestApi.PostAuthorizedAsync(
            client,
            "/api/ai-games",
            player.AccessToken,
            new { difficulty = 999 });

        Assert.Equal(
            HttpStatusCode.BadRequest,
            response.StatusCode);
    }

    // =============================================
    // TEST HELPERS
    // =============================================

    private static async Task<Guid> CreateGameAsync(
        HttpClient client,
        TestPlayer player,
        int difficulty = 1)
    {
        using var response = await TestApi.PostAuthorizedAsync(
            client,
            "/api/ai-games",
            player.AccessToken,
            new { difficulty });

        Assert.Equal(
            HttpStatusCode.Created,
            response.StatusCode);

        var json = await TestApi.ReadJsonAsync(response);

        return json.GetProperty("id").GetGuid();
    }

    private static Task<HttpResponseMessage> PostMoveAsync(
        HttpClient client,
        TestPlayer player,
        Guid gameId,
        int row,
        int column,
        int expectedMoveNumber)
    {
        return TestApi.PostAuthorizedAsync(
            client,
            $"/api/ai-games/{gameId}/moves",
            player.AccessToken,
            new
            {
                row,
                column,
                expectedMoveNumber
            });
    }

    private static async Task<JsonElement> ReadGameAsync(
        HttpClient client,
        TestPlayer player,
        Guid gameId)
    {
        using var response = await TestApi.GetAuthorizedAsync(
            client,
            $"/api/ai-games/{gameId}",
            player.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);

        return await TestApi.ReadJsonAsync(response);
    }
}