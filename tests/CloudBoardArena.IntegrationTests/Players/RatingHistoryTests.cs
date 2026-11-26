namespace CloudBoardArena.IntegrationTests.Players;

[Collection("CBA Database")]
public sealed class RatingHistoryTests
{
    private readonly CbaWebFactory _factory;

    public RatingHistoryTests(CbaWebFactory factory)
    {
        _factory = factory;
    }

    // TEST 1: Normal victory creates two rating records

    [Fact]
    [Trait("Category", "Database")]
    public async Task FiveInARow_CreatesCorrectRatingHistory()
    {
        using var client = _factory.CreateApiClient();

        var match = await CreateMatchAsync(client);

        // Black wins by placing five stones horizontally. White plays harmless stones on another row.
        var moves = new (TestPlayer Player, int Row, int Col)[]
        {
            (match.Black, 7, 0),
            (match.White, 8, 0),
            (match.Black, 7, 1),
            (match.White, 8, 1),
            (match.Black, 7, 2),
            (match.White, 8, 2),
            (match.Black, 7, 3),
            (match.White, 8, 3),
            (match.Black, 7, 4)
        };

        foreach (var (player, row, col) in moves)
        {
            await PlaceMoveAsync(
                client, match.GameId, player, row, col);
        }

        using var scope = _factory.Services.CreateScope();

        var db = scope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();

        var entries = await db.PlayerRatingHistories
            .AsNoTracking()
            .Where(x => x.GameId == match.GameId)
            .ToListAsync();

        // Exactly two records: one per player.
        Assert.Equal(2, entries.Count);

        var blackHistory = Assert.Single(
            entries,
            x => x.UserId == match.Black.UserId);

        var whiteHistory = Assert.Single(
            entries,
            x => x.UserId == match.White.UserId);

        // Both players start at 1200. win with K=32 changes ratings by 16.
        Assert.Equal(1200, blackHistory.OldRating);
        Assert.Equal(1216, blackHistory.NewRating);

        Assert.Equal(1200, whiteHistory.OldRating);
        Assert.Equal(1184, whiteHistory.NewRating);

        Assert.Equal(
            16,
            blackHistory.NewRating - blackHistory.OldRating);

        Assert.Equal(
            -16,
            whiteHistory.NewRating - whiteHistory.OldRating);

        // The history must match the actual current ratings.
        var blackRating = await db.PlayerRatings
            .AsNoTracking()
            .SingleAsync(x =>
                x.UserId == match.Black.UserId);

        var whiteRating = await db.PlayerRatings
            .AsNoTracking()
            .SingleAsync(x =>
                x.UserId == match.White.UserId);

        Assert.Equal(
            blackHistory.NewRating,
            blackRating.Rating);

        Assert.Equal(
            whiteHistory.NewRating,
            whiteRating.Rating);

        // Verify the public API for both players.
        var blackApi = await ReadHistoryAsync(
            client, match.Black.UserId);

        var whiteApi = await ReadHistoryAsync(
            client, match.White.UserId);

        var blackPoint = Assert.Single(
            blackApi.EnumerateArray());

        var whitePoint = Assert.Single(
            whiteApi.EnumerateArray());

        AssertHistoryPoint(
            blackPoint,
            match.GameId,
            1200,
            1216);

        AssertHistoryPoint(
            whitePoint,
            match.GameId,
            1200,
            1184);

        Assert.Equal(
            blackHistory.ChangedAt,
            blackPoint.GetProperty("changedAt")
                .GetDateTimeOffset());
    }

    // TEST 2: Accepted draw creates two zero-delta rows

    [Fact]
    [Trait("Category", "Database")]
    public async Task AcceptedDraw_CreatesZeroDeltaHistory()
    {
        using var client = _factory.CreateApiClient();

        var match = await CreateMatchAsync(client);

        // Black offers a draw.
        using var offer = await TestApi.PostAuthorizedAsync(
            client,
            $"/api/games/{match.GameId}/draw-offer",
            match.Black.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            offer.StatusCode);

        // White accepts.
        using var accept = await TestApi.PostAuthorizedAsync(
            client,
            $"/api/games/{match.GameId}/draw-offer/accept",
            match.White.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            accept.StatusCode);

        using var scope = _factory.Services.CreateScope();

        var db = scope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();

        var entries = await db.PlayerRatingHistories
            .AsNoTracking()
            .Where(x => x.GameId == match.GameId)
            .ToListAsync();

        Assert.Equal(2, entries.Count);

        foreach (var entry in entries)
        {
            Assert.Equal(1200, entry.OldRating);
            Assert.Equal(1200, entry.NewRating);
            Assert.Equal(
                0,
                entry.NewRating - entry.OldRating);
        }

        // Confirm the draw was also recorded in player stats.
        var playerIds = new[]
        {
            match.Black.UserId,
            match.White.UserId
        };

        var stats = await db.PlayerStats
            .AsNoTracking()
            .Where(x => playerIds.Contains(x.UserId))
            .ToListAsync();

        Assert.Equal(2, stats.Count);

        foreach (var player in stats)
        {
            Assert.Equal(1, player.GamesPlayed);
            Assert.Equal(1, player.Draws);
            Assert.Equal(0, player.Wins);
            Assert.Equal(0, player.Losses);
        }
    }

    // TEST 3: Invalid moves create no rating history
    [Fact]
    [Trait("Category", "Database")]
    public async Task InvalidMove_DoesNotCreateRatingHistory()
    {
        using var client = _factory.CreateApiClient();

        var match = await CreateMatchAsync(client);

        // Black places the first legal stone.
        await PlaceMoveAsync(
            client,
            match.GameId,
            match.Black,
            7,
            7);

        // White tries to place another stone on the same occupied cell.
        using var invalid = await TestApi.PostAuthorizedAsync(
            client,
            $"/api/games/{match.GameId}/moves",
            match.White.AccessToken,
            new { row = 7, column = 7 });

        Assert.Equal(
            HttpStatusCode.Conflict,
            invalid.StatusCode);

        using var scope = _factory.Services.CreateScope();

        var db = scope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();

        // No settlement should have occurred.
        var count = await db.PlayerRatingHistories
            .CountAsync(x => x.GameId == match.GameId);

        Assert.Equal(0, count);

        var game = await db.Games
            .AsNoTracking()
            .SingleAsync(x => x.Id == match.GameId);

        Assert.Equal(GameStatus.Active, game.Status);
        Assert.Equal(1, game.LastMoveNumber);

        // Public rating history remains empty.
        var history = await ReadHistoryAsync(
            client, match.Black.UserId);

        Assert.Equal(0, history.GetArrayLength());
    }


    // TEST 4: Concurrent resignation settles only once
    [Fact]
    [Trait("Category", "Database")]
    public async Task ConcurrentResign_CreatesHistoryOnlyOnce()
    {
        using var client = _factory.CreateApiClient();

        var match = await CreateMatchAsync(client);

        // White resigns twice concurrently.
        var responses = await Task.WhenAll(
            TestApi.PostAuthorizedAsync(
                client,
                $"/api/games/{match.GameId}/resign",
                match.White.AccessToken),

            TestApi.PostAuthorizedAsync(
                client,
                $"/api/games/{match.GameId}/resign",
                match.White.AccessToken));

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
                response.Dispose();
        }

        using var scope = _factory.Services.CreateScope();

        var db = scope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();

        var entries = await db.PlayerRatingHistories
            .AsNoTracking()
            .Where(x => x.GameId == match.GameId)
            .ToListAsync();

        // Two records total, not four.
        Assert.Equal(2, entries.Count);

        Assert.Single(
            entries,
            x => x.UserId == match.Black.UserId);

        Assert.Single(
            entries,
            x => x.UserId == match.White.UserId);

        var blackHistory = entries.Single(
            x => x.UserId == match.Black.UserId);

        var whiteHistory = entries.Single(
            x => x.UserId == match.White.UserId);

        Assert.Equal(1200, blackHistory.OldRating);
        Assert.Equal(1216, blackHistory.NewRating);

        Assert.Equal(1200, whiteHistory.OldRating);
        Assert.Equal(1184, whiteHistory.NewRating);

        // Player statistics must also be updated once.
        var blackStats = await db.PlayerStats
            .AsNoTracking()
            .SingleAsync(x =>
                x.UserId == match.Black.UserId);

        var whiteStats = await db.PlayerStats
            .AsNoTracking()
            .SingleAsync(x =>
                x.UserId == match.White.UserId);

        Assert.Equal(1, blackStats.GamesPlayed);
        Assert.Equal(1, blackStats.Wins);

        Assert.Equal(1, whiteStats.GamesPlayed);
        Assert.Equal(1, whiteStats.Losses);
    }


    // TEST 5: Database prevents duplicate history rows

    [Fact]
    [Trait("Category", "Database")]
    public async Task DuplicateHistoryRow_IsRejectedByDatabase()
    {
        using var client = _factory.CreateApiClient();

        var match = await CreateMatchAsync(client);


        using var resign = await TestApi.PostAuthorizedAsync(
            client,
            $"/api/games/{match.GameId}/resign",
            match.White.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            resign.StatusCode);

        using (var scope = _factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider
                .GetRequiredService<ApplicationDbContext>();

            var existing = await db.PlayerRatingHistories
                .AsNoTracking()
                .SingleAsync(x =>
                    x.GameId == match.GameId &&
                    x.UserId == match.Black.UserId);

            var duplicate = new PlayerRatingHistory(
                Guid.NewGuid(),
                existing.UserId,
                existing.GameId,
                existing.OldRating,
                existing.NewRating,
                existing.ChangedAt);

            db.PlayerRatingHistories.Add(duplicate);

            var exception =
                await Assert.ThrowsAsync<DbUpdateException>(
                    () => db.SaveChangesAsync());

            var postgresError = Assert.IsType<PostgresException>(
                exception.InnerException);

            Assert.Equal(
                PostgresErrorCodes.UniqueViolation,
                postgresError.SqlState);

            Assert.Equal(
                "IX_PlayerRatingHistories_GameId_UserId",
                postgresError.ConstraintName);
        }

        using var verifyScope =
            _factory.Services.CreateScope();

        var verifyDb = verifyScope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();

        var count = await verifyDb.PlayerRatingHistories
            .CountAsync(x => x.GameId == match.GameId);

        Assert.Equal(2, count);
    }

    // TEST 6: Rating history API filters and validation

    [Fact]
    [Trait("Category", "Database")]
    public async Task RatingHistoryApi_ValidatesFiltersAndLimits()
    {
        using var client = _factory.CreateApiClient();

        var match = await CreateMatchAsync(client);

        // complete the game, one history point for each player.
        using var resign = await TestApi.PostAuthorizedAsync(
            client,
            $"/api/games/{match.GameId}/resign",
            match.White.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            resign.StatusCode);

        var baseUrl =
            $"/api/players/{match.Black.UserId}/rating-history";

        var history = await ReadHistoryAsync(
            client, match.Black.UserId);

        var point = Assert.Single(history.EnumerateArray());

        var changedAt = point
            .GetProperty("changedAt")
            .GetDateTimeOffset();

        var encodedDate = Uri.EscapeDataString(
            changedAt.ToString("O"));

        // 'from' is inclusive.
        using var fromResponse = await client.GetAsync(
            $"{baseUrl}?from={encodedDate}&take=1");

        Assert.Equal(
            HttpStatusCode.OK,
            fromResponse.StatusCode);

        var included = await TestApi.ReadJsonAsync(
            fromResponse);

        Assert.Equal(1, included.GetArrayLength());

        using var toResponse = await client.GetAsync(
            $"{baseUrl}?to={encodedDate}");

        Assert.Equal(
            HttpStatusCode.OK,
            toResponse.StatusCode);

        var excluded = await TestApi.ReadJsonAsync(
            toResponse);

        Assert.Equal(0, excluded.GetArrayLength());

        // invalid take value must return 400.
        using var invalidTake = await client.GetAsync(
            $"{baseUrl}?take=0");

        Assert.Equal(
            HttpStatusCode.BadRequest,
            invalidTake.StatusCode);

        // invalid date range must return 400.
        var later = Uri.EscapeDataString(
            changedAt.AddMinutes(1).ToString("O"));

        using var invalidRange = await client.GetAsync(
            $"{baseUrl}?from={later}&to={encodedDate}");

        Assert.Equal(
            HttpStatusCode.BadRequest,
            invalidRange.StatusCode);
    }

    private sealed record Match(
        TestPlayer Black,
        TestPlayer White,
        Guid GameId);

    private static async Task<Match> CreateMatchAsync(
        HttpClient client)
    {
        var black = await TestApi.RegisterAsync(client);
        var white = await TestApi.RegisterAsync(client);

        // This existing helper creates the room,
        // joins the guest and starts the game.
        var (_, gameId) =
            await TestApi.CreateActiveGameAsync(
                client, black, white);

        return new Match(black, white, gameId);
    }

    private static async Task PlaceMoveAsync(
        HttpClient client,
        Guid gameId,
        TestPlayer player,
        int row,
        int column)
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

    private static async Task<JsonElement> ReadHistoryAsync(
        HttpClient client,
        Guid userId)
    {
        using var response = await client.GetAsync(
            $"/api/players/{userId}/rating-history");

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);

        return await TestApi.ReadJsonAsync(response);
    }

    private static void AssertHistoryPoint(
        JsonElement point,
        Guid expectedGameId,
        int expectedOldRating,
        int expectedNewRating)
    {
        Assert.Equal(
            expectedGameId,
            point.GetProperty("gameId").GetGuid());

        Assert.Equal(
            expectedOldRating,
            point.GetProperty("oldRating").GetInt32());

        Assert.Equal(
            expectedNewRating,
            point.GetProperty("newRating").GetInt32());

        Assert.Equal(
            expectedNewRating - expectedOldRating,
            point.GetProperty("change").GetInt32());

        Assert.NotEqual(
            JsonValueKind.Null,
            point.GetProperty("changedAt").ValueKind);
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task MatchHistory_FiltersCompletedGamesByDate()
    {
        using var client = _factory.CreateApiClient();

        var match = await CreateMatchAsync(client);

        var moves = new (TestPlayer Player, int Row, int Col)[]
        {
        (match.Black, 7, 0),
        (match.White, 8, 0),
        (match.Black, 7, 1),
        (match.White, 8, 1),
        (match.Black, 7, 2),
        (match.White, 8, 2),
        (match.Black, 7, 3),
        (match.White, 8, 3),
        (match.Black, 7, 4)
        };

        foreach (var (player, row, col) in moves)
        {
            await PlaceMoveAsync(
                client,
                match.GameId,
                player,
                row,
                col);
        }

        using var scope = _factory.Services.CreateScope();

        var db = scope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();

        var finishedAt = await db.Games
            .Where(game => game.Id == match.GameId)
            .Select(game => game.FinishedAt)
            .SingleAsync();

        Assert.NotNull(finishedAt);

        var from = Uri.EscapeDataString(
            finishedAt.Value.AddMinutes(-1)
                .ToUniversalTime()
                .ToString("O"));

        var to = Uri.EscapeDataString(
            finishedAt.Value.AddMinutes(1)
                .ToUniversalTime()
                .ToString("O"));

        var response = await client.GetAsync(
            $"/api/players/{match.Black.UserId}/history"
            + $"?page=1&pageSize=5&from={from}&to={to}");

        response.EnsureSuccessStatusCode();

        using var document =
            System.Text.Json.JsonDocument.Parse(
                await response.Content.ReadAsStringAsync());

        var root = document.RootElement;

        Assert.Equal(
            1,
            root.GetProperty("totalCount").GetInt32());

        var item = Assert.Single(
            root.GetProperty("items").EnumerateArray());

        Assert.Equal(
            match.GameId,
            item.GetProperty("gameId").GetGuid());

        // exclude the completed game.
        var futureFrom = Uri.EscapeDataString(
            finishedAt.Value.AddDays(1)
                .ToUniversalTime()
                .ToString("O"));

        var futureResponse = await client.GetAsync(
            $"/api/players/{match.Black.UserId}/history"
            + $"?page=1&pageSize=5&from={futureFrom}");

        futureResponse.EnsureSuccessStatusCode();

        using var futureDocument =
            System.Text.Json.JsonDocument.Parse(
                await futureResponse.Content.ReadAsStringAsync());

        Assert.Equal(
            0,
            futureDocument.RootElement
                .GetProperty("totalCount")
                .GetInt32());
    }
}