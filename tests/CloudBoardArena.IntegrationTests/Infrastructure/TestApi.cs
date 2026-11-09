namespace CloudBoardArena.IntegrationTests.Infrastructure;

public sealed record TestPlayer(
    Guid UserId,
    string AccessToken);

public static class TestApi
{
    public static async Task<TestPlayer> RegisterAsync(
        HttpClient client)
    {
        var suffix = Guid.NewGuid()
            .ToString("N")[..10];

        var username = $"test_{suffix}";

        using var response = await client.PostAsJsonAsync(
            "/api/auth/register",
            new
            {
                userName = username,
                email = $"{username}@example.test",
                password = "Integration123!"
            });

        Assert.Equal(
            HttpStatusCode.Created,
            response.StatusCode);

        using var document = JsonDocument.Parse(
            await response.Content.ReadAsStringAsync());

        var root = document.RootElement;

        return new TestPlayer(
            root.GetProperty("user")
                .GetProperty("id")
                .GetGuid(),

            root.GetProperty("accessToken")
                .GetString()!);
    }

    public static async Task<HttpResponseMessage>
        PostAuthorizedAsync(
            HttpClient client,
            string url,
            string token,
            object? body = null)
    {
        using var request =
            new HttpRequestMessage(HttpMethod.Post, url);

        request.Headers.Authorization =
            new AuthenticationHeaderValue(
                "Bearer",
                token);

        if (body is not null)
        {
            request.Content = JsonContent.Create(body);
        }

        return await client.SendAsync(request);
    }

    public static async Task<HttpResponseMessage>
        GetAuthorizedAsync(
            HttpClient client,
            string url,
            string token)
    {
        using var request =
            new HttpRequestMessage(HttpMethod.Get, url);

        request.Headers.Authorization =
            new AuthenticationHeaderValue(
                "Bearer",
                token);

        return await client.SendAsync(request);
    }

    public static async Task<(Guid RoomId, Guid GameId)>
        CreateActiveGameAsync(
            HttpClient client,
            TestPlayer host,
            TestPlayer guest)
    {
        // host creates a waiting room
        using var create = await PostAuthorizedAsync(
            client,
            "/api/rooms",
            host.AccessToken,
            new
            {
                name = "Integration match",
                visibility = 0,
                allowSpectators = true
            });

        Assert.Equal(
            HttpStatusCode.Created,
            create.StatusCode);

        var created = await ReadJsonAsync(create);

        var roomId = created
            .GetProperty("id")
            .GetGuid();

        // guest joins without starting the game
        using var join = await PostAuthorizedAsync(
            client,
            $"/api/rooms/{roomId}/join",
            guest.AccessToken,
            new { });

        Assert.Equal(
            HttpStatusCode.OK,
            join.StatusCode);

        var waiting = await ReadJsonAsync(join);

        Assert.Equal(
            0,
            waiting.GetProperty("status").GetInt32());

        Assert.Equal(
            2,
            waiting.GetProperty("playerCount").GetInt32());

        Assert.Equal(
            JsonValueKind.Null,
            waiting.GetProperty("gameId").ValueKind);

        // host manually starts the game
        using var start = await PostAuthorizedAsync(
            client,
            $"/api/rooms/{roomId}/start",
            host.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            start.StatusCode);

        var started = await ReadJsonAsync(start);

        Assert.Equal(
            1,
            started.GetProperty("status").GetInt32());

        var gameId = started
            .GetProperty("gameId")
            .GetGuid();

        return (roomId, gameId);
    }

    public static async Task<JsonElement> ReadJsonAsync(HttpResponseMessage response)
    {
        using var document = JsonDocument.Parse(
            await response.Content.ReadAsStringAsync()
        );

        return document.RootElement.Clone();
    }

    public static async Task<Guid> BecomeFriendsAsync(
        HttpClient client,
        TestPlayer sender,
        TestPlayer receiver
    )
    {
        using var request = await PostAuthorizedAsync(
            client,
            "/api/social/friend-requests",
            sender.AccessToken,
            new { receiverUserId = receiver.UserId}
        );

        Assert.Equal(
            HttpStatusCode.Created,
            request.StatusCode
        );

        var json = await ReadJsonAsync(request);

        var requestId = json    
            .GetProperty("requestId")
            .GetGuid();

        using var accept = await PostAuthorizedAsync(
            client,
            $"/api/social/friend-requests/{requestId}/accept",
            receiver.AccessToken
        );

        Assert.Equal(
            HttpStatusCode.OK,
            accept.StatusCode
        );

        return requestId;
    }
}