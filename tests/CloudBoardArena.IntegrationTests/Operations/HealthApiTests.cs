namespace CloudBoardArena.IntegrationTests.Operations;

[Collection("CBA Database")]
public sealed class HealthApiTests
{
    private readonly CbaWebFactory _factory;

    public HealthApiTests(CbaWebFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task Liveness_ReturnsHealthy()
    {
        using var client = _factory.CreateApiClient();

        using var response = await client.GetAsync(
            "/health/live");

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task Readiness_ReturnsHealthy_WhenDatabaseAvailable()
    {
        using var client = _factory.CreateApiClient();

        using var response = await client.GetAsync(
            "/health/ready");

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);
    }
}