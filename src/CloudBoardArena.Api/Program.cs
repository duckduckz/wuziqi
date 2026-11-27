var builder = WebApplication.CreateBuilder(args);

var migrateOnly =
    builder.Configuration.GetValue<bool>(
        "Database:MigrateOnly");

// configure production hosting only for the normal api
if (builder.Environment.IsProduction() && !migrateOnly)
{
    builder.Services.AddProductionForwardedHeaders(
        builder.Configuration);

    builder.Services.AddProductionDataProtection();
}

var applicationInsightsConnection =
    builder.Configuration[
        "APPLICATIONINSIGHTS_CONNECTION_STRING"];

if (!string.IsNullOrWhiteSpace(
        applicationInsightsConnection))
{
    builder.UseMicrosoftOpenTelemetry(options =>
    {
        options.Exporters = ExportTarget.AzureMonitor;

        options.AzureMonitor.ConnectionString =
            applicationInsightsConnection;
    });
}

builder.Logging.AddSimpleConsole(options =>
{
    options.IncludeScopes = true;
    options.SingleLine = true;
    options.TimestampFormat = "yyyy-MM-dd HH:mm:ss ";
});

// Controllers and global request validation
builder.Services
    .AddControllers(options =>
    {
        options.Filters.Add<RequestValidationFilter>();
    })
    .ConfigureApiBehaviorOptions(options =>
    {
        options.InvalidModelStateResponseFactory =
            actionContext =>
            {
                var errors =
                    actionContext.ModelState
                        .Where(entry =>
                            entry.Value?.Errors.Count > 0)
                        .ToDictionary(
                            entry => entry.Key,
                            entry => entry.Value!.Errors
                                .Select(error =>
                                    string.IsNullOrWhiteSpace(
                                        error.ErrorMessage)
                                        ? "Invalid request value."
                                        : error.ErrorMessage)
                                .ToArray());


                return ApiProblemFactory.ValidationResponse(
                    actionContext.HttpContext,
                    errors);
            };
    });


builder.Services.AddOpenApi();


// Register all validators from the API assembly
builder.Services
    .AddValidatorsFromAssemblyContaining<
        RegisterRequestValidator>();


// Current user
builder.Services.AddHttpContextAccessor();

builder.Services.AddScoped<
    ICurrentUser,
    HttpContextCurrentUser>();


// Application services
builder.Services.AddApplication();


// infrastructure, Identity, EF Core, JWT
builder.Services.AddInfrastructure(
    builder.Configuration);


builder.Services.AddHostedService<
    GameInviteExpirationWorker>();

     
builder.Services.AddSignalR(options =>
{
    options.MaximumReceiveMessageSize = 32 * 1024;
    options.EnableDetailedErrors = builder.Environment.IsDevelopment();
    options.AddFilter<AccountSessionHubFilter>();
});

builder.Services.AddSingleton<ConnectionRegistry>();

builder.Services.AddSingleton<IPresenceReader>(
    provider =>
        provider.GetRequiredService<ConnectionRegistry>());

builder.Services.AddSingleton<IGameSpectatorReader>(
    provider =>
        provider.GetRequiredService<ConnectionRegistry>());

builder.Services.AddSingleton<
    IRealtimeNotifier,
    SignalRRealtimeNotifier>();

builder.Services.AddScoped<RealtimeEventPublisher>();



builder.Services.AddSingleton<ISpectatorCountReader>(
    provider => provider.GetRequiredService<ConnectionRegistry>()
);

var allowedOrigins = builder.Configuration.GetSection("COrs:AllowedOrigins").Get<string[]>() ?? Array.Empty<string>();

builder.Services.AddCors(options =>
{
    options.AddPolicy("Frontend", policy =>
    {
        policy
            .WithOrigins(allowedOrigins)
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials()
            .WithExposedHeaders("X-Correlation-ID");
    });
});

builder.Services.AddApiRateLimiting(
    builder.Configuration);

builder.Services.AddApiHealthChecks();

var app = builder.Build();

// restore the original client address and request scheme
if (app.Environment.IsProduction() && !migrateOnly)
{
    app.UseForwardedHeaders();
}

// apply database migrations without starting the api
if (migrateOnly)
{
    await ApplyDatabaseMigrationsAsync(app);

    await app.DisposeAsync();

    return;
}


// Seed the Identity roles before serving requests
await SeedIdentityRolesAsync(
    app.Services);


// OpenAPI documentation in Development only
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();

    app.MapScalarApiReference(options =>
    {
        options.Title = "CloudBoard Arena API";
        options.Theme = ScalarTheme.DeepSpace;
    });
}

app.UseMiddleware<RequestCorrelationMiddleware>();

// Handle unexpected exceptions and application errors
app.UseMiddleware<ApiExceptionMiddleware>();


// Handle responses such as 401, 403 and 404 that do not already have response bodies.
app.UseStatusCodePages(async statusCodeContext =>
{
    var context = statusCodeContext.HttpContext;

    var statusCode =
        context.Response.StatusCode;


    var code = statusCode switch
    {
        StatusCodes.Status401Unauthorized =>
            ErrorCodes.Unauthorized,

        StatusCodes.Status403Forbidden =>
            ErrorCodes.Forbidden,

        StatusCodes.Status404NotFound =>
            ErrorCodes.EndpointNotFound,

        _ => "HTTP_ERROR"
    };


    var detail = statusCode switch
    {
        StatusCodes.Status401Unauthorized =>
            "Authentication is required or the token is invalid.",

        StatusCodes.Status403Forbidden =>
            "You do not have permission to access this resource.",

        StatusCodes.Status404NotFound =>
            "The requested endpoint was not found.",

        _ => "The request could not be completed."
    };


    var problem = ApiProblemFactory.Create(
        context,
        statusCode,
        code,
        detail);


    await ApiProblemFactory.WriteAsync(
        context,
        problem);
});


app.UseHttpsRedirection();
app.UseRouting();
app.UseCors("Frontend");
app.UseMiddleware<CookieOriginGuardMiddleware>();
app.UseAuthentication();
app.UseRateLimiter();
app.UseAuthorization();


app.MapHub<PresenceHub>(
    "/hubs/presence",
    options =>
        options.CloseOnAuthenticationExpiration = true);

app.MapHub<LobbyHub>(
    "/hubs/lobby",
    options =>
        options.CloseOnAuthenticationExpiration = true);

app.MapHub<GameHub>(
    "/hubs/game",
    options =>
        options.CloseOnAuthenticationExpiration = true);

app.MapHub<UserHub>(
    "/hubs/user",
    options =>
        options.CloseOnAuthenticationExpiration = true);
app.MapControllers();
app.MapApiHealthChecks();


app.Run();


static async Task ApplyDatabaseMigrationsAsync(
    WebApplication app)
{
    await using var scope =
        app.Services.CreateAsyncScope();

    var db = scope.ServiceProvider
        .GetRequiredService<ApplicationDbContext>();

    // verify that production migrations target the intended database
    if (app.Environment.IsProduction())
    {
        await db.Database.ExecuteSqlRawAsync(
            """
            DO $$
            BEGIN
                IF current_database() <> 'cloudboardarena'
                    OR current_user <> 'cba_migrator'
                THEN
                    RAISE EXCEPTION
                        'Unexpected production migration database or role';
                END IF;
            END
            $$;
            """);
    }

    var pendingMigrations =
        (await db.Database.GetPendingMigrationsAsync())
        .ToArray();

    app.Logger.LogInformation(
        "Applying {MigrationCount} pending database migrations.",
        pendingMigrations.Length);

    // apply existing ef core migrations
    await db.Database.MigrateAsync();

    // protect migration metadata from the runtime account
    if (app.Environment.IsProduction())
    {
        await db.Database.ExecuteSqlRawAsync(
            """
            REVOKE ALL PRIVILEGES
            ON TABLE public."__EFMigrationsHistory"
            FROM cba_app;
            """);
    }

    app.Logger.LogInformation(
        "Database migrations completed.");
}



// existing role-seeding method
static async Task SeedIdentityRolesAsync(
    IServiceProvider services)
{
    using var scope =
        services.CreateScope();


    var identityService =
        scope.ServiceProvider
            .GetRequiredService<IIdentityService>();


    foreach (var role in AppRoles.All)
    {
        var result =
            await identityService.EnsureRoleExistsAsync(
                role);


        if (result.Succeeded)
        {
            continue;
        }


        var errors =
            string.Join(
                " ",
                result.Errors.Select(
                    error => error.Description));


        throw new InvalidOperationException(
            $"Failed to create Identity role '{role}'. {errors}");
    }
}

public partial class Program
{
}
