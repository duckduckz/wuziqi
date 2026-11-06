
using System.Security.Cryptography;
using CloudBoardArena.Infrastructure.Persistence;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Hosting;
using Npgsql;

namespace CloudBoardArena.IntegrationTests.Infrastructure;

public sealed class CbaWebFactory
    : WebApplicationFactory<Program>
{
    private readonly string _connectionString;
    private readonly string _signingKey;

    public CbaWebFactory()
    {
        // 1. Get the dedicated integration-test database.
        _connectionString =
            Environment.GetEnvironmentVariable(
                "CBA_TEST_CONNECTION")
            ?? throw new InvalidOperationException(
                "CBA_TEST_CONNECTION must be set "
                + "before running integration tests.");

        var connectionBuilder =
            new NpgsqlConnectionStringBuilder(
                _connectionString);

        // 2. Prevent tests from accidentally writing
        // to the development or production database.
        if (!string.Equals(
                connectionBuilder.Database,
                "cloudboardarena_test",
                StringComparison.Ordinal))
        {
            throw new InvalidOperationException(
                "Integration tests must use "
                + "the cloudboardarena_test database.");
        }

        // Restrict this tutorial's test factory to
        // a database on the local machine.
        if (connectionBuilder.Host is not
            ("localhost" or "127.0.0.1"))
        {
            throw new InvalidOperationException(
                "Integration tests must use "
                + "a local PostgreSQL host.");
        }

        // 3. Generate a separate JWT key for this test host.
        _signingKey = Convert.ToBase64String(
            RandomNumberGenerator.GetBytes(48));

        // 4. Apply migrations before the API starts.
        // Program.cs seeds Identity roles during startup.
        var options =
            new DbContextOptionsBuilder<ApplicationDbContext>()
                .UseNpgsql(_connectionString)
                .Options;

        using var db = new ApplicationDbContext(options);

        db.Database.Migrate();
    }

    // =====================================================
    // IMPORTANT: CONFIGURATION BEFORE PROGRAM STARTUP
    // =====================================================

    protected override IHost CreateHost(
        IHostBuilder builder)
    {
        // Unlike ConfigureWebHost.ConfigureAppConfiguration,
        // host configuration is available when Program.cs
        // calls WebApplication.CreateBuilder(args).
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
                        = "http://localhost:5173"
                });
        });

        return base.CreateHost(builder);
    }

    // =====================================================
    // TEST ENVIRONMENT
    // =====================================================

    protected override void ConfigureWebHost(
        IWebHostBuilder builder)
    {
        builder.UseEnvironment("Testing");
    }

    // =====================================================
    // HTTPS TEST CLIENT
    // =====================================================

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
