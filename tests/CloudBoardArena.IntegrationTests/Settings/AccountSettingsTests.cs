namespace CloudBoardArena.IntegrationTests.Settings;

[Collection("CBA Database")]
public sealed class AccountSettingsTests
{
    private readonly CbaWebFactory _factory;

    public AccountSettingsTests(
        CbaWebFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task ChangePassword_RejectsWrongPassword()
    {
        using var client = _factory.CreateApiClient();

        var player = await TestApi.RegisterAsync(
            client);

        using var response =
            await TestApi.PostAuthorizedAsync(
                client,
                "/api/auth/account/change-password",
                player.AccessToken,
                new
                {
                    currentPassword = "Incorrect123!",
                    newPassword = "NewIntegration456!"
                });

        Assert.Equal(
            HttpStatusCode.BadRequest,
            response.StatusCode);

        using var me =
            await TestApi.GetAuthorizedAsync(
                client,
                "/api/auth/me",
                player.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            me.StatusCode);
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task ChangePassword_InvalidatesOldAccessToken()
    {
        using var client = _factory.CreateApiClient();

        var player = await TestApi.RegisterAsync(
            client);

        using var response =
            await TestApi.PostAuthorizedAsync(
                client,
                "/api/auth/account/change-password",
                player.AccessToken,
                new
                {
                    currentPassword = "Integration123!",
                    newPassword = "NewIntegration456!"
                });

        Assert.Equal(
            HttpStatusCode.NoContent,
            response.StatusCode);

        using var me =
            await TestApi.GetAuthorizedAsync(
                client,
                "/api/auth/me",
                player.AccessToken);

        Assert.Equal(
            HttpStatusCode.Unauthorized,
            me.StatusCode);
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task ChangePassword_AllowsLoginWithNewPassword()
    {
        using var client = _factory.CreateApiClient();

        var player = await TestApi.RegisterAsync(
            client);

        using var me =
            await TestApi.GetAuthorizedAsync(
                client,
                "/api/auth/me",
                player.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            me.StatusCode);

        var account = await TestApi.ReadJsonAsync(
            me);

        var username = account
            .GetProperty("userName")
            .GetString();

        using var change =
            await TestApi.PostAuthorizedAsync(
                client,
                "/api/auth/account/change-password",
                player.AccessToken,
                new
                {
                    currentPassword = "Integration123!",
                    newPassword = "NewIntegration456!"
                });

        Assert.Equal(
            HttpStatusCode.NoContent,
            change.StatusCode);

        using var login = await client.PostAsJsonAsync(
            "/api/auth/login",
            new
            {
                userNameOrEmail = username,
                password = "NewIntegration456!"
            });

        Assert.Equal(
            HttpStatusCode.OK,
            login.StatusCode);
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task LogoutAll_InvalidatesExistingAccessToken()
    {
        using var client = _factory.CreateApiClient();

        var player = await TestApi.RegisterAsync(
            client);

        using var logout =
            await TestApi.PostAuthorizedAsync(
                client,
                "/api/auth/logout-all",
                player.AccessToken);

        Assert.Equal(
            HttpStatusCode.NoContent,
            logout.StatusCode);

        using var me =
            await TestApi.GetAuthorizedAsync(
                client,
                "/api/auth/me",
                player.AccessToken);

        Assert.Equal(
            HttpStatusCode.Unauthorized,
            me.StatusCode);
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task ChangeEmail_RejectsInvalidVerificationToken()
    {
        using var client = _factory.CreateApiClient();

        var player = await TestApi.RegisterAsync(
            client);

        var newEmail =
            $"{Guid.NewGuid():N}@example.test";

        using var response =
            await TestApi.PostAuthorizedAsync(
                client,
                "/api/auth/account/change-email/confirm",
                player.AccessToken,
                new
                {
                    currentPassword = "Integration123!",
                    newEmail,
                    token = "invalid-verification-token"
                });

        Assert.Equal(
            HttpStatusCode.BadRequest,
            response.StatusCode);
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task AccountDeletion_RequiresAuthentication()
    {
        using var client = _factory.CreateApiClient();

        using var response = await client.PostAsJsonAsync(
            "/api/auth/account/delete",
            new
            {
                currentPassword = "Integration123!",
                confirmation = "DELETE"
            });

        Assert.Equal(
            HttpStatusCode.Unauthorized,
            response.StatusCode);
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task ChangePassword_RejectsShortPassword()
    {
        using var client = _factory.CreateApiClient();

        var player = await TestApi.RegisterAsync(
            client);

        using var response =
            await TestApi.PostAuthorizedAsync(
                client,
                "/api/auth/account/change-password",
                player.AccessToken,
                new
                {
                    currentPassword = "Integration123!",
                    newPassword = "short"
                });

        Assert.Equal(
            HttpStatusCode.BadRequest,
            response.StatusCode);
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task ChangeEmail_RejectsInvalidEmailAddress()
    {
        using var client = _factory.CreateApiClient();

        var player = await TestApi.RegisterAsync(
            client);

        using var response =
            await TestApi.PostAuthorizedAsync(
                client,
                "/api/auth/account/change-email/request",
                player.AccessToken,
                new
                {
                    currentPassword = "Integration123!",
                    newEmail = "invalid-email"
                });

        Assert.Equal(
            HttpStatusCode.BadRequest,
            response.StatusCode);
    }

    [Fact]
    [Trait("Category", "Database")]
    public async Task ChangeEmail_RejectsMissingVerificationToken()
    {
        using var client = _factory.CreateApiClient();

        var player = await TestApi.RegisterAsync(
            client);

        var newEmail =
            $"{Guid.NewGuid():N}@example.test";

        using var response =
            await TestApi.PostAuthorizedAsync(
                client,
                "/api/auth/account/change-email/confirm",
                player.AccessToken,
                new
                {
                    currentPassword = "Integration123!",
                    newEmail
                });

        Assert.Equal(
            HttpStatusCode.BadRequest,
            response.StatusCode);
    }



    [Fact]
    [Trait("Category", "Database")]
    public async Task AccountDeletion_IsForbiddenWhenDisabled()
    {
        using var client =
            _factory.CreateApiClient();

        var player =
            await TestApi.RegisterAsync(client);

        using var response =
            await TestApi.PostAuthorizedAsync(
                client,
                "/api/auth/account/delete",
                player.AccessToken,
                new
                {
                    currentPassword = "Integration123!",
                    confirmation = "DELETE"
                });

        Assert.Equal(
            HttpStatusCode.Forbidden,
            response.StatusCode);

        // verify that the account still exists and the session remains valid
        using var me =
            await TestApi.GetAuthorizedAsync(
                client,
                "/api/auth/me",
                player.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            me.StatusCode);
    }


    [Fact]
    [Trait("Category", "Database")]
    public async Task DeletionAvailability_ReturnsDisabled()
    {
        using var client =
            _factory.CreateApiClient();

        var player =
            await TestApi.RegisterAsync(client);

        using var response =
            await TestApi.GetAuthorizedAsync(
                client,
                "/api/auth/account/deletion-availability",
                player.AccessToken);

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);

        var result =
            await TestApi.ReadJsonAsync(response);

        Assert.False(
            result.GetProperty("enabled").GetBoolean());
    }

}