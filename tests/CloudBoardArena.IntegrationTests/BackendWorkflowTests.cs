using System.Net;
using System.Text.Json;
using CloudBoardArena.IntegrationTests.Infrastructure;
using Xunit;

namespace CloudBoardArena.IntegrationTests;

[Collection("CBA Database")]
public sealed class BackendWorkflowTests
{
    private readonly CbaWebFactory _factory;

    public BackendWorkflowTests(CbaWebFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task Auth_RequiresValidJwt()
    {
        using var client = _factory.CreateApiClient();

        // An anonymous client cannot access /auth/me.
        using var anonymous = await client.GetAsync(
            "/api/auth/me");

        Assert.Equal(
            HttpStatusCode.Unauthorized,
            anonymous.StatusCode);

        // Register a real player through the API.
        var player = await TestApi.RegisterAsync(client);

        using var authenticated =
            await TestApi.GetAuthorizedAsync(
                client,
                "/api/auth/me",
                player.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            authenticated.StatusCode);
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task Game_ConcurrentMoves_DoNotCorruptBoard()
    {
        using var client = _factory.CreateApiClient();

        var alice = await TestApi.RegisterAsync(client);
        var bob = await TestApi.RegisterAsync(client);

        var (_, gameId) =
            await TestApi.CreateActiveGameAsync(
                client, alice, bob);

        
        var attempts = await Task.WhenAll(
            TestApi.PostAuthorizedAsync(
                client,
                $"/api/games/{gameId}/moves",
                alice.AccessToken,
                new { row = 7, column = 7 }),

            TestApi.PostAuthorizedAsync(
                client,
                $"/api/games/{gameId}/moves",
                alice.AccessToken,
                new { row = 7, column = 8 })
        );

        try
        {
            Assert.Single(attempts, x => x.StatusCode == HttpStatusCode.Created);

            Assert.Single(attempts, x => x.StatusCode == HttpStatusCode.Conflict);
        }
        finally
        {
            foreach (var response in attempts)
            {
                response.Dispose();
            }
        }

        // Read actual persisted moves from PostgreSQL.
        using var history = await TestApi.GetAuthorizedAsync(
            client,
            $"/api/games/{gameId}/moves",
            alice.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            history.StatusCode);

        using var document = JsonDocument.Parse(
            await history.Content.ReadAsStringAsync());

        Assert.Equal(
            1,
            document.RootElement.GetArrayLength());
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task Resignation_FinishesGame()
    {
        using var client = _factory.CreateApiClient();

        var alice = await TestApi.RegisterAsync(client);
        var bob = await TestApi.RegisterAsync(client);

        var (_, gameId) =
            await TestApi.CreateActiveGameAsync(
                client, alice, bob);

        // Bob resigns.
        using var resign = await TestApi.PostAuthorizedAsync(
            client,
            $"/api/games/{gameId}/resign",
            bob.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            resign.StatusCode);

        // Read the authoritative game snapshot.
        using var response =
            await TestApi.GetAuthorizedAsync(
                client,
                $"/api/games/{gameId}",
                alice.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);

        using var document = JsonDocument.Parse(
            await response.Content.ReadAsStringAsync());

        Assert.Equal(
            1,
            document.RootElement
                .GetProperty("status")
                .GetInt32());

        Assert.Equal(
            alice.UserId,
            document.RootElement
                .GetProperty("winnerUserId")
                .GetGuid());
    }
}