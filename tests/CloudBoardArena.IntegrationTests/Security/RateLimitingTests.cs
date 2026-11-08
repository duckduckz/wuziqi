using System.Net;
using System.Net.Http.Json;
using CloudBoardArena.IntegrationTests.Infrastructure;
using CloudBoardArena.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Xunit;

namespace CloudBoardArena.IntegrationTests.Security;

[Collection("CBA Database")]
public sealed class RateLimitingTests
{
    private sealed class StrictRateLimitFactory
        : CbaWebFactory
    {
        protected override int TestAuthRequestsPerMinute => 2;
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task Registration_ExcessRequests_Return429()
    {
        using var factory = new StrictRateLimitFactory();
        using var client = factory.CreateApiClient();

        var usernames = Enumerable.Range(0, 3)
            .Select(_ =>
                "limit_" + Guid.NewGuid()
                    .ToString("N")[..10])
            .ToArray();

        var statuses = new List<HttpStatusCode>();

        foreach (var username in usernames)
        {
            using var response = await client.PostAsJsonAsync(
                "/api/auth/register",
                new
                {
                    userName = username,
                    email = $"{username}@example.test",
                    password = "Integration123!"
                });

            statuses.Add(response.StatusCode);
        }

        Assert.Equal(
            HttpStatusCode.Created,
            statuses[0]);

        Assert.Equal(
            HttpStatusCode.Created,
            statuses[1]);

        Assert.Equal(
            HttpStatusCode.TooManyRequests,
            statuses[2]);

        // rejected 3rd registration must not have created a user in the database.
        using var scope = factory.Services.CreateScope();

        var db = scope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();

        Assert.False(await db.Users.AnyAsync(
            user => user.UserName == usernames[2]));
    }
}