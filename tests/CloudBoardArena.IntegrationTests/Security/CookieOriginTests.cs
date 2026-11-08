using System.Net;
using CloudBoardArena.IntegrationTests.Infrastructure;
using Xunit;

namespace CloudBoardArena.IntegrationTests.Security;

[Collection("CBA Database")]
public sealed class CookieOriginTests
{
    private readonly CbaWebFactory _factory;

    public CookieOriginTests(CbaWebFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task Refresh_RejectsUntrustedOrigin()
    {
        using var client = _factory.CreateApiClient();

        using var request = new HttpRequestMessage(
            HttpMethod.Post,
            "/api/auth/refresh");

        request.Headers.TryAddWithoutValidation(
            "Origin",
            "https://untrusted.example");

        using var response = await client.SendAsync(request);

        Assert.Equal(
            HttpStatusCode.Forbidden,
            response.StatusCode);
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task Refresh_AllowsConfiguredFrontendOrigin()
    {
        using var client = _factory.CreateApiClient();

        using var request = new HttpRequestMessage(
            HttpMethod.Post,
            "/api/auth/refresh");

        request.Headers.TryAddWithoutValidation(
            "Origin",
            "http://localhost:5173");

        using var response = await client.SendAsync(request);

        // origin is permitted, but there is no refresh token cookie in this request.
        Assert.Equal(
            HttpStatusCode.Unauthorized,
            response.StatusCode);
    }
}