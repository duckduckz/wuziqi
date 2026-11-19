namespace CloudBoardArena.IntegrationTests.Rooms;

[Collection("CBA Database")]
public sealed class ReusableRoomApiTests
{
    private readonly CbaWebFactory _factory;

    public ReusableRoomApiTests(CbaWebFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task FinishedRoom_CanStartAnotherGame()
    {
        using var client = _factory.CreateApiClient();

        var host = await TestApi.RegisterAsync(client);
        var guest = await TestApi.RegisterAsync(client);

        var (roomId, firstGameId) =
            await TestApi.CreateActiveGameAsync(
                client,
                host,
                guest);

        // finish Game 1 by resignation. resigning player remains a room member.
        using var resign =
            await TestApi.PostAuthorizedAsync(
                client,
                $"/api/games/{firstGameId}/resign",
                guest.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            resign.StatusCode);

        // room now Finished.
        using var finishedResponse =
            await TestApi.GetAuthorizedAsync(
                client,
                $"/api/rooms/{roomId}",
                host.AccessToken);

        var finished =
            await TestApi.ReadJsonAsync(finishedResponse);

        Assert.Equal(
            2,
            finished.GetProperty("status").GetInt32());

        Assert.Equal(
            2,
            finished.GetProperty("playerCount").GetInt32());

        Assert.Equal(
            firstGameId,
            finished.GetProperty("gameId").GetGuid());

        // start another match in the SAME room.
        using var startAgain =
            await TestApi.PostAuthorizedAsync(
                client,
                $"/api/rooms/{roomId}/start",
                host.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            startAgain.StatusCode);

        var secondRoomState =
            await TestApi.ReadJsonAsync(startAgain);

        var secondGameId = secondRoomState
            .GetProperty("gameId")
            .GetGuid();

        Assert.NotEqual(
            firstGameId,
            secondGameId);

        Assert.Equal(
            1,
            secondRoomState.GetProperty("status").GetInt32());

        // both games must exist in the database.
        using var scope = _factory.Services.CreateScope();

        var db = scope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();

        var games = await db.Games
            .AsNoTracking()
            .Where(game => game.RoomId == roomId)
            .OrderBy(game => game.StartedAt)
            .ToListAsync();

        Assert.Equal(2, games.Count);

        Assert.Contains(
            games,
            game =>
                game.Id == firstGameId &&
                game.Status == GameStatus.Finished);

        Assert.Contains(
            games,
            game =>
                game.Id == secondGameId &&
                game.Status == GameStatus.Active);

        Assert.Single(
            games,
            game => game.Status == GameStatus.Active);

        Assert.Equal(
            0,
            games.Single(
                game => game.Id == secondGameId)
                .LastMoveNumber);
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task NewPlayerCanJoinAfterPreviousGuestLeaves()
    {
        using var client = _factory.CreateApiClient();

        var host = await TestApi.RegisterAsync(client);
        var oldGuest = await TestApi.RegisterAsync(client);
        var newGuest = await TestApi.RegisterAsync(client);

        var (roomId, firstGameId) =
            await TestApi.CreateActiveGameAsync(
                client,
                host,
                oldGuest);

        using var resign =
            await TestApi.PostAuthorizedAsync(
                client,
                $"/api/games/{firstGameId}/resign",
                oldGuest.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            resign.StatusCode);

        // old guest leaves the finished room.
        using var leave =
            await TestApi.PostAuthorizedAsync(
                client,
                $"/api/rooms/{roomId}/leave",
                oldGuest.AccessToken);

        Assert.Equal(
            HttpStatusCode.NoContent,
            leave.StatusCode);

        // new guest joins the same room.
        using var join =
            await TestApi.PostAuthorizedAsync(
                client,
                $"/api/rooms/{roomId}/join",
                newGuest.AccessToken,
                new { });

        Assert.Equal(
            HttpStatusCode.OK,
            join.StatusCode);

        var joined =
            await TestApi.ReadJsonAsync(join);

        Assert.Equal(
            roomId,
            joined.GetProperty("id").GetGuid());

        Assert.Equal(
            2,
            joined.GetProperty("playerCount").GetInt32());

        // original host starts Game #2.
        using var start =
            await TestApi.PostAuthorizedAsync(
                client,
                $"/api/rooms/{roomId}/start",
                host.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            start.StatusCode);

        var secondRoomState =
            await TestApi.ReadJsonAsync(start);

        var secondGameId = secondRoomState
            .GetProperty("gameId")
            .GetGuid();

        Assert.NotEqual(
            firstGameId,
            secondGameId);

        using var gameResponse =
            await TestApi.GetAuthorizedAsync(
                client,
                $"/api/games/{secondGameId}",
                newGuest.AccessToken);

        var secondGame =
            await TestApi.ReadJsonAsync(gameResponse);

        Assert.Equal(
            host.UserId,
            secondGame.GetProperty("blackPlayerId").GetGuid());

        Assert.Equal(
            newGuest.UserId,
            secondGame.GetProperty("whitePlayerId").GetGuid());
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task LeavingHost_TransfersRoomToRemainingPlayer()
    {
        using var client = _factory.CreateApiClient();

        var host = await TestApi.RegisterAsync(client);
        var guest = await TestApi.RegisterAsync(client);
        var newPlayer = await TestApi.RegisterAsync(client);

        var (roomId, gameId) =
            await TestApi.CreateActiveGameAsync(
                client,
                host,
                guest);

        using var resign =
            await TestApi.PostAuthorizedAsync(
                client,
                $"/api/games/{gameId}/resign",
                host.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            resign.StatusCode);

        using var leave =
            await TestApi.PostAuthorizedAsync(
                client,
                $"/api/rooms/{roomId}/leave",
                host.AccessToken);

        Assert.Equal(
            HttpStatusCode.NoContent,
            leave.StatusCode);

        using var roomResponse =
            await TestApi.GetAuthorizedAsync(
                client,
                $"/api/rooms/{roomId}",
                guest.AccessToken);

        var room =
            await TestApi.ReadJsonAsync(roomResponse);

        Assert.Equal(
            guest.UserId,
            room.GetProperty("hostUserId").GetGuid());

        Assert.Equal(
            1,
            room.GetProperty("playerCount").GetInt32());

        Assert.Equal(
            2,
            room.GetProperty("status").GetInt32());

        using var join =
            await TestApi.PostAuthorizedAsync(
                client,
                $"/api/rooms/{roomId}/join",
                newPlayer.AccessToken,
                new { });

        Assert.Equal(
            HttpStatusCode.OK,
            join.StatusCode);

        using var start =
            await TestApi.PostAuthorizedAsync(
                client,
                $"/api/rooms/{roomId}/start",
                guest.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            start.StatusCode);

        var nextRoomState =
            await TestApi.ReadJsonAsync(start);

        Assert.NotEqual(
            gameId,
            nextRoomState.GetProperty("gameId").GetGuid());
    }


    [Fact]
    [Trait("Category", "Database")]
    public async Task RoomChat_RemainsAvailableAfterGameFinishes()
    {
        using var client = _factory.CreateApiClient();

        var host = await TestApi.RegisterAsync(client);
        var guest = await TestApi.RegisterAsync(client);

        var (roomId, gameId) =
            await TestApi.CreateActiveGameAsync(
                client,
                host,
                guest);

        // Game ends, but both memberships remain active.
        using var resign =
            await TestApi.PostAuthorizedAsync(
                client,
                $"/api/games/{gameId}/resign",
                guest.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            resign.StatusCode);

        // Room chat should remain writable after the game.
        using var firstMessage =
            await TestApi.PostAuthorizedAsync(
                client,
                $"/api/rooms/{roomId}/messages",
                host.AccessToken,
                new
                {
                    content = "Good game! Want another round?"
                });

        Assert.Equal(
            HttpStatusCode.Created,
            firstMessage.StatusCode);

        using var secondMessage =
            await TestApi.PostAuthorizedAsync(
                client,
                $"/api/rooms/{roomId}/messages",
                guest.AccessToken,
                new
                {
                    content = "Yes! Let's play again."
                });

        Assert.Equal(
            HttpStatusCode.Created,
            secondMessage.StatusCode);

        // Start Game #2.
        using var startAgain =
            await TestApi.PostAuthorizedAsync(
                client,
                $"/api/rooms/{roomId}/start",
                host.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            startAgain.StatusCode);

        // Both previous room messages remain saved.
        using var history =
            await TestApi.GetAuthorizedAsync(
                client,
                $"/api/rooms/{roomId}/messages?take=50",
                host.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            history.StatusCode);

        var messages =
            await TestApi.ReadJsonAsync(history);

        var contents = messages.EnumerateArray()
            .Select(message =>
                message.GetProperty("content").GetString())
            .ToArray();

        Assert.Contains(
            "Good game! Want another round?",
            contents);

        Assert.Contains(
            "Yes! Let's play again.",
            contents);

        // Room chat stays non-writable during active play.
        using var rejected =
            await TestApi.PostAuthorizedAsync(
                client,
                $"/api/rooms/{roomId}/messages",
                host.AccessToken,
                new
                {
                    content = "This belongs in game chat."
                });

        Assert.Equal(
            HttpStatusCode.Conflict,
            rejected.StatusCode);
    }


    [Fact]
    [Trait("Category", "Database")]
    public async Task ConcurrentRematchStarts_CreateOnlyOneNewGame()
    {
        using var client = _factory.CreateApiClient();

        var host = await TestApi.RegisterAsync(client);
        var guest = await TestApi.RegisterAsync(client);

        var (roomId, firstGameId) =
            await TestApi.CreateActiveGameAsync(
                client,
                host,
                guest);

        using var resign =
            await TestApi.PostAuthorizedAsync(
                client,
                $"/api/games/{firstGameId}/resign",
                guest.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            resign.StatusCode);

        var responses = await Task.WhenAll(
            TestApi.PostAuthorizedAsync(
                client,
                $"/api/rooms/{roomId}/start",
                host.AccessToken),

            TestApi.PostAuthorizedAsync(
                client,
                $"/api/rooms/{roomId}/start",
                host.AccessToken));

        try
        {
            Assert.Single(
                responses,
                response =>
                    response.StatusCode == HttpStatusCode.OK);

            Assert.Single(
                responses,
                response =>
                    response.StatusCode == HttpStatusCode.Conflict);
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

        var games = await db.Games
            .AsNoTracking()
            .Where(game => game.RoomId == roomId)
            .ToListAsync();

        Assert.Equal(2, games.Count);

        Assert.Single(
            games,
            game => game.Status == GameStatus.Active);

        Assert.Single(
            games,
            game => game.Status == GameStatus.Finished);
    }


    [Fact]
    [Trait("Category", "Database")]
    public async Task PreviousGuest_CanLeaveAndRejoinSameRoom()
    {
        using var client = _factory.CreateApiClient();

        var host = await TestApi.RegisterAsync(client);
        var guest = await TestApi.RegisterAsync(client);

        var (roomId, firstGameId) =
            await TestApi.CreateActiveGameAsync(
                client,
                host,
                guest);

        using var resign =
            await TestApi.PostAuthorizedAsync(
                client,
                $"/api/games/{firstGameId}/resign",
                guest.AccessToken);

        Assert.Equal(HttpStatusCode.OK, resign.StatusCode);

        using var leave =
            await TestApi.PostAuthorizedAsync(
                client,
                $"/api/rooms/{roomId}/leave",
                guest.AccessToken);

        Assert.Equal(
            HttpStatusCode.NoContent,
            leave.StatusCode);

        using var rejoin =
            await TestApi.PostAuthorizedAsync(
                client,
                $"/api/rooms/{roomId}/join",
                guest.AccessToken,
                new { });

        Assert.Equal(HttpStatusCode.OK, rejoin.StatusCode);

        var room = await TestApi.ReadJsonAsync(rejoin);

        Assert.Equal(
            2,
            room.GetProperty("playerCount").GetInt32());

        using var start =
            await TestApi.PostAuthorizedAsync(
                client,
                $"/api/rooms/{roomId}/start",
                host.AccessToken);

        Assert.Equal(HttpStatusCode.OK, start.StatusCode);

        var nextRoomState =
            await TestApi.ReadJsonAsync(start);

        Assert.NotEqual(
            firstGameId,
            nextRoomState.GetProperty("gameId").GetGuid());
    }


    [Fact]
    [Trait("Category", "Database")]
    public async Task PlayerActivity_MultipleGamesInSameRoom_ReturnsSingleActivity()
    {
        using var client = _factory.CreateApiClient();

        var host = await TestApi.RegisterAsync(client);
        var guest = await TestApi.RegisterAsync(client);

        var (roomId, firstGameId) =
            await TestApi.CreateActiveGameAsync(
                client,
                host,
                guest);

        // Finish Game #1.
        using var firstResign =
            await TestApi.PostAuthorizedAsync(
                client,
                $"/api/games/{firstGameId}/resign",
                guest.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            firstResign.StatusCode);

        // Start Game #2 in the same room.
        using var secondStart =
            await TestApi.PostAuthorizedAsync(
                client,
                $"/api/rooms/{roomId}/start",
                host.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            secondStart.StatusCode);

        var secondRoomState =
            await TestApi.ReadJsonAsync(secondStart);

        var secondGameId =
            secondRoomState.GetProperty("gameId").GetGuid();

        Assert.NotEqual(firstGameId, secondGameId);

        // Player activity must reference Game #2 only.
        foreach (var player in new[] { host, guest })
        {
            using var response =
                await TestApi.GetAuthorizedAsync(
                    client,
                    "/api/players/me",
                    player.AccessToken);

            Assert.Equal(
                HttpStatusCode.OK,
                response.StatusCode);

            var profile =
                await TestApi.ReadJsonAsync(response);

            Assert.True(
                profile.GetProperty("isInRoom").GetBoolean());

            Assert.True(
                profile.GetProperty("isPlaying").GetBoolean());

            Assert.Equal(
                roomId,
                profile.GetProperty("currentRoomId").GetGuid());

            Assert.Equal(
                secondGameId,
                profile.GetProperty("currentGameId").GetGuid());
        }

        // Finish Game #2.
        using var secondResign =
            await TestApi.PostAuthorizedAsync(
                client,
                $"/api/games/{secondGameId}/resign",
                guest.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            secondResign.StatusCode);

        // Room remains active, but no game is active.
        using var finishedResponse =
            await TestApi.GetAuthorizedAsync(
                client,
                "/api/players/me",
                host.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            finishedResponse.StatusCode);

        var finishedProfile =
            await TestApi.ReadJsonAsync(finishedResponse);

        Assert.True(
            finishedProfile.GetProperty("isInRoom").GetBoolean());

        Assert.False(
            finishedProfile.GetProperty("isPlaying").GetBoolean());

        Assert.Equal(
            roomId,
            finishedProfile.GetProperty("currentRoomId").GetGuid());

        Assert.Equal(
            JsonValueKind.Null,
            finishedProfile.GetProperty("currentGameId").ValueKind);
    }



}
