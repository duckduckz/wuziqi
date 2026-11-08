using System.Net;
using CloudBoardArena.IntegrationTests.Infrastructure;
using Xunit;

namespace CloudBoardArena.IntegrationTests.Security;

[Collection("CBA Database")]
public sealed class AdminAuthorizationTests
{
    private readonly CbaWebFactory _factory;

    public AdminAuthorizationTests(CbaWebFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task NormalPlayer_CannotAccessAdminReports()
    {
        using var client = _factory.CreateApiClient();

        var player = await TestApi.RegisterAsync(client);

        using var response = await TestApi.GetAuthorizedAsync(
            client,
            "/api/admin/reports",
            player.AccessToken);

        Assert.Equal(
            HttpStatusCode.Forbidden,
            response.StatusCode);
    }
}