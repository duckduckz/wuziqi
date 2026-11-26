namespace CloudBoardArena.IntegrationTests.Settings;

[Collection("CBA Database")]
public sealed class ProfilePrivacyTests
{
    private readonly CbaWebFactory _factory;

    public ProfilePrivacyTests(
        CbaWebFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task Privacy_DefaultsToVisible()
    {
        using var client = _factory.CreateApiClient();

        var player = await TestApi.RegisterAsync(
            client);

        using var response =
            await TestApi.GetAuthorizedAsync(
                client,
                "/api/settings/privacy",
                player.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);

        var json = await TestApi.ReadJsonAsync(
            response);

        Assert.True(
            json.GetProperty("showBio")
                .GetBoolean());

        Assert.True(
            json.GetProperty("showJoinedDate")
                .GetBoolean());

        Assert.True(
            json.GetProperty("showMatchHistory")
                .GetBoolean());

        Assert.True(
            json.GetProperty("showRatingHistory")
                .GetBoolean());
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task Privacy_RequiresAuthentication()
    {
        using var client = _factory.CreateApiClient();

        using var response = await client.GetAsync(
            "/api/settings/privacy");

        Assert.Equal(
            HttpStatusCode.Unauthorized,
            response.StatusCode);
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task Privacy_HidesPublicProfileFields()
    {
        using var client = _factory.CreateApiClient();

        var player = await TestApi.RegisterAsync(
            client);

        await DisablePrivacyAsync(
            client,
            player.AccessToken);

        using var response = await client.GetAsync(
            $"/api/players/{player.UserId}");

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);

        var json = await TestApi.ReadJsonAsync(
            response);

        Assert.True(
            !json.TryGetProperty("bio", out var bio)
            || bio.ValueKind == JsonValueKind.Null);

        Assert.True(
            !json.TryGetProperty("createdAt", out var createdAt)
            || createdAt.ValueKind == JsonValueKind.Null);

        Assert.False(
            json.GetProperty("canViewMatchHistory")
                .GetBoolean());

        Assert.False(
            json.GetProperty("canViewRatingHistory")
                .GetBoolean());
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task Privacy_OwnerCanViewOwnProfile()
    {
        using var client = _factory.CreateApiClient();

        var player = await TestApi.RegisterAsync(
            client);

        await DisablePrivacyAsync(
            client,
            player.AccessToken);

        using var response =
            await TestApi.GetAuthorizedAsync(
                client,
                "/api/players/me",
                player.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);

        var json = await TestApi.ReadJsonAsync(
            response);

        Assert.NotEqual(
            JsonValueKind.Null,
            json.GetProperty("createdAt").ValueKind);

        Assert.True(
            json.GetProperty("canViewMatchHistory")
                .GetBoolean());

        Assert.True(
            json.GetProperty("canViewRatingHistory")
                .GetBoolean());
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task Privacy_BlocksDirectHistoryRequests()
    {
        using var client = _factory.CreateApiClient();

        var owner = await TestApi.RegisterAsync(
            client);

        var visitor = await TestApi.RegisterAsync(
            client);

        await DisablePrivacyAsync(
            client,
            owner.AccessToken);

        using var matches =
            await TestApi.GetAuthorizedAsync(
                client,
                $"/api/players/{owner.UserId}/history",
                visitor.AccessToken);

        Assert.Equal(
            HttpStatusCode.Forbidden,
            matches.StatusCode);

        using var ratings =
            await TestApi.GetAuthorizedAsync(
                client,
                $"/api/players/{owner.UserId}/rating-history",
                visitor.AccessToken);

        Assert.Equal(
            HttpStatusCode.Forbidden,
            ratings.StatusCode);
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task Privacy_OwnerCanAccessPrivateHistory()
    {
        using var client = _factory.CreateApiClient();

        var owner = await TestApi.RegisterAsync(
            client);

        await DisablePrivacyAsync(
            client,
            owner.AccessToken);

        using var matches =
            await TestApi.GetAuthorizedAsync(
                client,
                $"/api/players/{owner.UserId}/history",
                owner.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            matches.StatusCode);

        using var ratings =
            await TestApi.GetAuthorizedAsync(
                client,
                $"/api/players/{owner.UserId}/rating-history",
                owner.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            ratings.StatusCode);
    }

    private static async Task DisablePrivacyAsync(
        HttpClient client,
        string accessToken)
    {
        using var request = new HttpRequestMessage(
            HttpMethod.Put,
            "/api/settings/privacy");

        request.Headers.Authorization =
            new AuthenticationHeaderValue(
                "Bearer",
                accessToken);

        request.Content = JsonContent.Create(
            new
            {
                showBio = false,
                showJoinedDate = false,
                showMatchHistory = false,
                showRatingHistory = false
            });

        using var response = await client.SendAsync(
            request);

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task Privacy_RejectsMissingPreferences()
    {
        using var client = _factory.CreateApiClient();

        var player = await TestApi.RegisterAsync(
            client);

        using var request = new HttpRequestMessage(
            HttpMethod.Put,
            "/api/settings/privacy");

        request.Headers.Authorization =
            new AuthenticationHeaderValue(
                "Bearer",
                player.AccessToken);

        request.Content = JsonContent.Create(
            new
            {
                showBio = false
            });

        using var response = await client.SendAsync(
            request);

        Assert.Equal(
            HttpStatusCode.BadRequest,
            response.StatusCode);
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task Privacy_RejectsNullPreferences()
    {
        using var client = _factory.CreateApiClient();

        var player = await TestApi.RegisterAsync(
            client);

        using var request = new HttpRequestMessage(
            HttpMethod.Put,
            "/api/settings/privacy");

        request.Headers.Authorization =
            new AuthenticationHeaderValue(
                "Bearer",
                player.AccessToken);

        request.Content = JsonContent.Create(
            new
            {
                showBio = (bool?)null,
                showJoinedDate = true,
                showMatchHistory = true,
                showRatingHistory = true
            });

        using var response = await client.SendAsync(
            request);

        Assert.Equal(
            HttpStatusCode.BadRequest,
            response.StatusCode);
    }
}