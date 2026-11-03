namespace CloudBoardArena.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(
        this IServiceCollection services,
        IConfiguration configuration
    )
    {
        var connectionString = configuration.GetConnectionString("DefaultConnection") ?? throw new InvalidOperationException("connection string 'defaultconnection' was not found");

        services.AddDbContext<ApplicationDbContext>(
            options =>
            {
                options.UseNpgsql(connectionString);
            }
        );

        services.AddScoped<IUnitOfWork, UnitOfWork>();

        services.AddScoped<IRoomRepository, RoomRepository>();

        services.AddScoped<IGameRepository, GameRepository>();

        services.AddScoped<IMessagingRepository, MessagingRepository>();

        services.AddScoped<ISocialRepository, SocialRepository>();

        services.AddScoped<INotificationRepository, NotificationRepository>();

        services.AddScoped<IPlayerRepository, PlayerRepository>();

        services.AddScoped<IRefreshTokenRepository, RefreshTokenRepository>();

        services.AddScoped<IGameInviteRepository, GameInviteRepository>();

        services.AddScoped<IReportRepository, ReportRepository>();

        return services;
    }
}
