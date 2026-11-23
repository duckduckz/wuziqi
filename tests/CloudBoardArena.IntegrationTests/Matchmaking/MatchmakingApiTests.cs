namespace CloudBoardArena.IntegrationTests.Matchmaking;

[Collection("CBA Database")]
public sealed class MatchmakingApiTests
{
    private readonly CbaWebFactory _factory;

    public MatchmakingApiTests(CbaWebFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task FirstPlayer_StartsWaitingSearch()
    {
        using var client = _factory.CreateApiClient();

        var player = await TestApi.RegisterAsync(client);

        using var response =
            await TestApi.PostAuthorizedAsync(
                client,
                "/api/matchmaking/search",
                player.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);

        var result = await TestApi.ReadJsonAsync(response);

        Assert.Equal(
            "searching",
            result.GetProperty("status").GetString());

        Assert.Equal(
            JsonValueKind.Null,
            result.GetProperty("gameId").ValueKind);

        using var cancel = await DeleteAuthorizedAsync(
            client,
            player.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            cancel.StatusCode);
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task TwoPlayers_CreateOneActiveGame()
    {
        using var client = _factory.CreateApiClient();

        var first = await TestApi.RegisterAsync(client);
        var second = await TestApi.RegisterAsync(client);

        using var firstSearch =
            await TestApi.PostAuthorizedAsync(
                client,
                "/api/matchmaking/search",
                first.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            firstSearch.StatusCode);

        using var secondSearch =
            await TestApi.PostAuthorizedAsync(
                client,
                "/api/matchmaking/search",
                second.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            secondSearch.StatusCode);

        var secondResult =
            await TestApi.ReadJsonAsync(secondSearch);

        Assert.Equal(
            "matched",
            secondResult.GetProperty("status").GetString());

        var gameId = secondResult
            .GetProperty("gameId").GetGuid();

        var roomId = secondResult
            .GetProperty("roomId").GetGuid();

        using var firstStatus =
            await TestApi.GetAuthorizedAsync(
                client,
                "/api/matchmaking/status",
                first.AccessToken);

        var firstResult =
            await TestApi.ReadJsonAsync(firstStatus);

        Assert.Equal(
            "matched",
            firstResult.GetProperty("status").GetString());

        Assert.Equal(
            gameId,
            firstResult.GetProperty("gameId").GetGuid());

        using var scope = _factory.Services.CreateScope();

        var db = scope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();

        Assert.Equal(
            1,
            await db.Games.CountAsync(
                x => x.RoomId == roomId));

        Assert.Equal(
            2,
            await db.RoomPlayers.CountAsync(
                x => x.RoomId == roomId
                    && x.LeftAt == null));

        var game = await db.Games
            .SingleAsync(x => x.Id == gameId);

        Assert.Equal(
            GameStatus.Active,
            game.Status);

        Assert.Equal(
            first.UserId,
            game.BlackPlayerId);

        Assert.Equal(
            second.UserId,
            game.WhitePlayerId);
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task CancelledSearch_DoesNotCreateGame()
    {
        using var client = _factory.CreateApiClient();

        var first = await TestApi.RegisterAsync(client);
        var second = await TestApi.RegisterAsync(client);

        using var start =
            await TestApi.PostAuthorizedAsync(
                client,
                "/api/matchmaking/search",
                first.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            start.StatusCode);

        using var cancelled =
            await DeleteAuthorizedAsync(
                client,
                first.AccessToken);

        var cancelledResult =
            await TestApi.ReadJsonAsync(cancelled);

        Assert.Equal(
            "idle",
            cancelledResult.GetProperty("status").GetString());

        // The cancelled first player must not be matched.
        using var secondStart =
            await TestApi.PostAuthorizedAsync(
                client,
                "/api/matchmaking/search",
                second.AccessToken);

        var secondResult =
            await TestApi.ReadJsonAsync(secondStart);

        Assert.Equal(
            "searching",
            secondResult.GetProperty("status").GetString());

        using var firstStatus =
            await TestApi.GetAuthorizedAsync(
                client,
                "/api/matchmaking/status",
                first.AccessToken);

        var firstResult =
            await TestApi.ReadJsonAsync(firstStatus);

        Assert.Equal(
            "idle",
            firstResult.GetProperty("status").GetString());

        using var secondCancel =
            await DeleteAuthorizedAsync(
                client,
                second.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            secondCancel.StatusCode);
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task DuplicateSearch_IsIdempotent()
    {
        using var client = _factory.CreateApiClient();

        var player = await TestApi.RegisterAsync(client);

        using var first =
            await TestApi.PostAuthorizedAsync(
                client,
                "/api/matchmaking/search",
                player.AccessToken);

        using var second =
            await TestApi.PostAuthorizedAsync(
                client,
                "/api/matchmaking/search",
                player.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            first.StatusCode);

        Assert.Equal(
            HttpStatusCode.OK,
            second.StatusCode);

        using var scope = _factory.Services.CreateScope();

        var db = scope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();

        Assert.Equal(
            1,
            await db.MatchmakingTickets.CountAsync(
                t => t.UserId == player.UserId));

        using var cancel =
            await DeleteAuthorizedAsync(
                client,
                player.AccessToken);
    }

    private static async Task<HttpResponseMessage>
        DeleteAuthorizedAsync(
            HttpClient client,
            string accessToken)
    {
        using var request = new HttpRequestMessage(
            HttpMethod.Delete,
            "/api/matchmaking/search");

        request.Headers.Authorization =
            new AuthenticationHeaderValue(
                "Bearer",
                accessToken);

        return await client.SendAsync(request);
    }
}
