

var builder =
    WebApplication.CreateBuilder(args);


builder.Services.AddControllers();

builder.Services.AddOpenApi();


builder.Services.AddHttpContextAccessor();

builder.Services.AddScoped<
    ICurrentUser,
    HttpContextCurrentUser>();


builder.Services.AddSingleton(
    TimeProvider.System);

builder.Services.AddScoped<
    IAuthService,
    AuthService>();


builder.Services.AddInfrastructure(
    builder.Configuration);


var app =
    builder.Build();


await SeedIdentityRolesAsync(
    app.Services);


if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference(options =>
    {
        options.Title = "CloudBoard Arena API";
        options.Theme = ScalarTheme.DeepSpace;
    });
}


app.UseMiddleware<
    ApiExceptionMiddleware>();


app.UseHttpsRedirection();

app.UseAuthentication();

app.UseAuthorization();


app.MapControllers();


app.Run();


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
                    error =>
                        error.Description));


        throw new InvalidOperationException(
            $"Failed to create Identity role '{role}'. {errors}");
    }
}
