namespace CloudBoardArena.IntegrationTests.Players;

[Collection("CBA Database")]
public sealed class LeaderboardTests
{
    private readonly CbaWebFactory _factory;

    public LeaderboardTests(
        CbaWebFactory factory)
    {
        _factory = factory;
    }


    [Fact]
    [Trait("Category", "Database")]
    public async Task PublicRankings_ReturnOrderedPositions()
    {
        using var client = _factory.CreateApiClient();

        await TestApi.RegisterAsync(client);
        await TestApi.RegisterAsync(client);

        using var response = await client.GetAsync(
            "/api/leaderboard/rankings?page=1&pageSize=10");

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);

        var json = await TestApi.ReadJsonAsync(
            response);

        var items = json
            .GetProperty("items")
            .EnumerateArray()
            .ToArray();

        Assert.True(items.Length >= 2);

        for (var index = 0; index < items.Length; index++)
        {
            Assert.Equal(
                index + 1,
                items[index]
                    .GetProperty("position")
                    .GetInt32());
        }
    }


    [Fact]
    [Trait("Category", "Database")]
    public async Task Search_PreservesGlobalPosition()
    {
        using var client = _factory.CreateApiClient();

        var player = await TestApi.RegisterAsync(
            client);

        using var myRankResponse =
            await TestApi.GetAuthorizedAsync(
                client,
                "/api/leaderboard/my-rank",
                player.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            myRankResponse.StatusCode);

        var myRank = await TestApi.ReadJsonAsync(
            myRankResponse);

        var username = myRank
            .GetProperty("username")
            .GetString()!;

        var position = myRank
            .GetProperty("position")
            .GetInt32();

        using var response = await client.GetAsync(
            "/api/leaderboard/rankings"
            + $"?q={Uri.EscapeDataString(username)}");

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);

        var json = await TestApi.ReadJsonAsync(
            response);

        var item = Assert.Single(
            json.GetProperty("items")
                .EnumerateArray());

        Assert.Equal(
            player.UserId,
            item.GetProperty("userId").GetGuid());

        Assert.Equal(
            position,
            item.GetProperty("position").GetInt32());
    }


    [Fact]
    [Trait("Category", "Database")]
    public async Task FriendsFilter_ReturnsOnlyFriends()
    {
        using var client = _factory.CreateApiClient();

        var current = await TestApi.RegisterAsync(
            client);

        var friend = await TestApi.RegisterAsync(
            client);

        var outsider = await TestApi.RegisterAsync(
            client);

        await TestApi.BecomeFriendsAsync(
            client,
            current,
            friend);

        using var response =
            await TestApi.GetAuthorizedAsync(
                client,
                "/api/leaderboard/rankings"
                + "?friendsOnly=true&page=1&pageSize=10",
                current.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);

        var json = await TestApi.ReadJsonAsync(
            response);

        var items = json
            .GetProperty("items")
            .EnumerateArray()
            .ToArray();

        var item = Assert.Single(items);

        Assert.Equal(
            friend.UserId,
            item.GetProperty("userId").GetGuid());

        Assert.DoesNotContain(
            items,
            entry =>
                entry.GetProperty("userId").GetGuid()
                    == outsider.UserId);

        Assert.Equal(
            1,
            json.GetProperty("totalCount").GetInt64());
    }


    [Fact]
    [Trait("Category", "Database")]
    public async Task AnonymousVisitor_CannotFilterFriends()
    {
        using var client = _factory.CreateApiClient();

        using var response = await client.GetAsync(
            "/api/leaderboard/rankings?friendsOnly=true");

        Assert.Equal(
            HttpStatusCode.Forbidden,
            response.StatusCode);
    }


    [Fact]
    [Trait("Category", "Database")]
    public async Task HistoricalRanking_ExcludesFutureAccounts()
    {
        using var client = _factory.CreateApiClient();

        var yesterday = DateTimeOffset.UtcNow
            .AddDays(-1)
            .ToString("yyyy-MM-dd");

        var player = await TestApi.RegisterAsync(
            client);

        using var rankResponse =
            await TestApi.GetAuthorizedAsync(
                client,
                "/api/leaderboard/my-rank",
                player.AccessToken);

        var rank = await TestApi.ReadJsonAsync(
            rankResponse);

        var username = rank
            .GetProperty("username")
            .GetString()!;

        using var response = await client.GetAsync(
            "/api/leaderboard/rankings"
            + $"?q={Uri.EscapeDataString(username)}"
            + $"&date={yesterday}");

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);

        var json = await TestApi.ReadJsonAsync(
            response);

        Assert.Empty(
            json.GetProperty("items")
                .EnumerateArray());

        Assert.Equal(
            0,
            json.GetProperty("totalCount").GetInt64());
    }


    [Fact]
    [Trait("Category", "Database")]
    public async Task FutureRankingDate_ReturnsBadRequest()
    {
        using var client = _factory.CreateApiClient();

        var tomorrow = DateTimeOffset.UtcNow
            .AddDays(1)
            .ToString("yyyy-MM-dd");

        using var response = await client.GetAsync(
            "/api/leaderboard/rankings"
            + $"?date={tomorrow}");

        Assert.Equal(
            HttpStatusCode.BadRequest,
            response.StatusCode);
    }


    [Theory]
    [InlineData("week")]
    [InlineData("month")]
    [InlineData("year")]
    [Trait("Category", "Database")]
    public async Task PeriodRankings_AcceptsSupportedPeriods(
        string period)
    {
        using var client = _factory.CreateApiClient();

        using var response = await client.GetAsync(
            "/api/leaderboard/period"
            + $"?period={period}&page=1&pageSize=5");

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);

        var json = await TestApi.ReadJsonAsync(
            response);

        Assert.True(
            json.GetProperty("items")
                .GetArrayLength() <= 5);
    }


    [Fact]
    [Trait("Category", "Database")]
    public async Task UnsupportedPeriod_ReturnsBadRequest()
    {
        using var client = _factory.CreateApiClient();

        using var response = await client.GetAsync(
            "/api/leaderboard/period?period=invalid");

        Assert.Equal(
            HttpStatusCode.BadRequest,
            response.StatusCode);
    }
}