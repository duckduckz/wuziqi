namespace CloudBoardArena.IntegrationTests.Rooms;

[Collection("CBA Database")]
public sealed class RoomSettingsApiTests
{
    private readonly CbaWebFactory _factory;

    public RoomSettingsApiTests(CbaWebFactory factory)
    {
        _factory = factory;
    }

    // Insert the test method here.

    [Fact]
    [Trait("Category", "Database")]
    public async Task HostCanEditWaitingRoom()
    {
        using var client = _factory.CreateApiClient();

        var host = await TestApi.RegisterAsync(client);

        using var create = await TestApi.PostAuthorizedAsync(
            client,
            "/api/rooms",
            host.AccessToken,
            new
            {
                name = "Old Name",
                visibility = 0,
                allowSpectators = true
            });

        Assert.Equal(
            HttpStatusCode.Created,
            create.StatusCode);

        var created = await TestApi.ReadJsonAsync(create);
        var roomId = created.GetProperty("id").GetGuid();

        using var request = new HttpRequestMessage(
            HttpMethod.Put,
            $"/api/rooms/{roomId}/settings");

        request.Headers.Authorization =
            new System.Net.Http.Headers.AuthenticationHeaderValue(
                "Bearer",
                host.AccessToken);

        request.Content = JsonContent.Create(new
        {
            name = "New Name",
            visibility = 0,
            allowSpectators = false
        });

        using var response = await client.SendAsync(request);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var updated = await TestApi.ReadJsonAsync(response);

        Assert.Equal(
            "New Name",
            updated.GetProperty("name").GetString());

        Assert.False(
            updated.GetProperty("allowSpectators").GetBoolean());
    }
}