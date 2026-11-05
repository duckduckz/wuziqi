namespace CloudBoardArena.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(
        this IServiceCollection services)
    {
        services.AddSingleton(
            TimeProvider.System);


        services.AddScoped<
            IAuthService,
            AuthService>();

        services.AddScoped<
            IPlayerService,
            PlayerService>();

        services.AddScoped<
            ISocialService,
            SocialService>();

        services.AddScoped<
            IRoomService,
            RoomService>();


        return services;
    }
}
