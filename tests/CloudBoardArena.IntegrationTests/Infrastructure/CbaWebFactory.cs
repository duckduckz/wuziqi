namespace CloudBoardArena.IntegrationTests.Infrastructure;

public class CbaWebFactory
    : WebApplicationFactory<Program>
{
    private readonly string _connectionString;
    private readonly string _signingKey;

    public CbaWebFactory()
    {
        _connectionString =
            Environment.GetEnvironmentVariable(
                "CBA_TEST_CONNECTION")
            ?? throw new InvalidOperationException(
                "CBA_TEST_CONNECTION must be set "
                + "before running integration tests.");

        var connectionBuilder =
            new NpgsqlConnectionStringBuilder(
                _connectionString);

        if (!string.Equals(
                connectionBuilder.Database,
                "cloudboardarena_test",
                StringComparison.Ordinal))
        {
            throw new InvalidOperationException(
                "Integration tests must use "
                + "the cloudboardarena_test database.");
        }

        if (connectionBuilder.Host is not
            ("localhost" or "127.0.0.1"))
        {
            throw new InvalidOperationException(
                "Integration tests must use "
                + "a local PostgreSQL host.");
        }

        _signingKey = Convert.ToBase64String(
            RandomNumberGenerator.GetBytes(48));

        var options =
            new DbContextOptionsBuilder<ApplicationDbContext>()
                .UseNpgsql(_connectionString)
                .Options;

        using var db = new ApplicationDbContext(options);

        db.Database.Migrate();
    }

    protected virtual int TestAuthRequestsPerMinute => 10000;

    // CONFIGURATION BEFORE PROGRAM STARTUP
    protected override IHost CreateHost(
        IHostBuilder builder)
    {
        builder.ConfigureHostConfiguration(config =>
        {
            config.AddInMemoryCollection(
                new Dictionary<string, string?>
                {
                    ["ConnectionStrings:DefaultConnection"]
                        = _connectionString,

                    ["Jwt:Issuer"]
                        = "CloudBoardArena.Test",

                    ["Jwt:Audience"]
                        = "CloudBoardArena.Test.Api",

                    ["Jwt:SigningKey"]
                        = _signingKey,

                    ["Jwt:AccessTokenMinutes"]
                        = "30",

                    ["Jwt:RefreshTokenDays"]
                        = "1",

                    ["Cors:AllowedOrigins:0"]
                        = "http://localhost:5173",
                        
                    ["RateLimits:GeneralRequestsPerMinute"] = "10000",
                    ["RateLimits:AuthRequestsPerMinute"] =
    TestAuthRequestsPerMinute.ToString(),
                    ["RateLimits:RefreshRequestsPerMinute"] = "10000",
                    ["RateLimits:ChatRequestsPerTenSeconds"] = "10000",
                    ["RateLimits:DirectMessagesPerThirtySeconds"] = "10000",
                    ["RateLimits:SocialRequestsPerMinute"] = "10000",
                    ["RateLimits:InvitesPerMinute"] = "10000",
                    ["AccountDeletion:Enabled"] = "false"
                });
        });

        return base.CreateHost(builder);
    }

    // TEST ENVIRONMENT
    protected override void ConfigureWebHost(
        IWebHostBuilder builder)
    {
        builder.UseEnvironment("Testing");
    }

    // HTTPS TEST CLIENT
    public HttpClient CreateApiClient()
    {
        return CreateClient(
            new WebApplicationFactoryClientOptions
            {
                BaseAddress = new Uri("https://localhost"),
                AllowAutoRedirect = false
            });
    }
}
