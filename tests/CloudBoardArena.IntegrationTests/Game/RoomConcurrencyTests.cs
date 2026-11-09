namespace CloudBoardArena.IntegrationTests.Rooms;

[Collection("CBA Database")]
public sealed class RoomConcurrencyTests
{
    private readonly CbaWebFactory _factory;

    public RoomConcurrencyTests(CbaWebFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task TwoGuests_OnlyOneGetsLastSeat()
    {
        using var client = _factory.CreateApiClient();

        var host = await TestApi.RegisterAsync(client);
        var bob = await TestApi.RegisterAsync(client);
        var charlie = await TestApi.RegisterAsync(client);

        using var create = await TestApi.PostAuthorizedAsync(
            client,
            "/api/rooms",
            host.AccessToken,
            new
            {
                name = "Concurrent join test",
                visibility = 0,
                allowSpectators = true
            });

        Assert.Equal(HttpStatusCode.Created, create.StatusCode);

        var room = await TestApi.ReadJsonAsync(create);
        var roomId = room.GetProperty("id").GetGuid();

        var responses = await Task.WhenAll(
            TestApi.PostAuthorizedAsync(
                client,
                $"/api/rooms/{roomId}/join",
                bob.AccessToken,
                new { }),

            TestApi.PostAuthorizedAsync(
                client,
                $"/api/rooms/{roomId}/join",
                charlie.AccessToken,
                new { }));

        try
        {
            Assert.Single(
                responses,
                response => response.StatusCode
                    == HttpStatusCode.OK);

            Assert.Single(
                responses,
                response => response.StatusCode
                    == HttpStatusCode.Conflict);
        }
        finally
        {
            foreach (var response in responses)
            {
                response.Dispose();
            }
        }

        using var scope = _factory.Services.CreateScope();

        var db = scope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();

        // joining fills the room but does not start a game
        Assert.Equal(
            0,
            await db.Games.CountAsync(game =>
                game.RoomId == roomId));

        // the host starts the game
        using var start = await TestApi.PostAuthorizedAsync(
            client,
            $"/api/rooms/{roomId}/start",
            host.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            start.StatusCode);

        // exactly one game is created
        Assert.Equal(
            1,
            await db.Games.CountAsync(game =>
                game.RoomId == roomId));
    }
}