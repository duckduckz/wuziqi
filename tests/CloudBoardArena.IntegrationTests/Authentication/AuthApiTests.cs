namespace CloudBoardArena.IntegrationTests.Authentication;

[Collection("CBA Database")]
public sealed class AuthApiTests
{
    private readonly CbaWebFactory _factory;

    public AuthApiTests(CbaWebFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task RefreshRotation_OldTokenCannotBeReused()
    {
        using var client = _factory.CreateApiClient();

        var username =
            "rotation_" + Guid.NewGuid().ToString("N")[..10];

        using var register = await client.PostAsJsonAsync(
            "/api/auth/register",
            new
            {
                userName = username,
                email = $"{username}@example.test",
                password = "Integration123!"
            });

        Assert.Equal(
            HttpStatusCode.Created,
            register.StatusCode);

        // extract refresh cookie A.
        var cookieA = ExtractRefreshCookie(register);

        // first refresh succeeds and generates cookie B.
        using var firstRefresh = await RefreshWithCookieAsync(
            cookieA);

        var firstRefreshBody =
            await firstRefresh.Content.ReadAsStringAsync();

        Assert.True(
            firstRefresh.StatusCode == HttpStatusCode.OK,
            $"First refresh failed: " +
            $"{firstRefresh.StatusCode}. " +
            $"Response: {firstRefreshBody}");

        var cookieB = ExtractRefreshCookie(firstRefresh);

        Assert.NotEqual(cookieA, cookieB);

        // reusing cookie A must fail.
        using var replay = await RefreshWithCookieAsync(
            cookieA);

        Assert.Equal(
            HttpStatusCode.Unauthorized,
            replay.StatusCode);

        // cookie B remains usable with your current refresh-token rotation implementation.
        using var secondRefresh = await RefreshWithCookieAsync(
            cookieB);

        Assert.Equal(
            HttpStatusCode.OK,
            secondRefresh.StatusCode);
    }

    private async Task<HttpResponseMessage> RefreshWithCookieAsync(
        string cookie)
    {
        using var client = _factory.CreateApiClient();

        using var request = new HttpRequestMessage(
            HttpMethod.Post,
            "/api/auth/refresh");

        request.Headers.TryAddWithoutValidation(
            "Cookie",
            cookie);

        return await client.SendAsync(request);
    }

    private static string ExtractRefreshCookie(
        HttpResponseMessage response)
    {
        Assert.True(
            response.Headers.TryGetValues(
                "Set-Cookie",
                out var values));

        var header = Assert.Single(
            values!,
            value => value.StartsWith(
                "cloudboard.refresh_token=",
                StringComparison.Ordinal));

        return header.Split(';')[0];
    }
}