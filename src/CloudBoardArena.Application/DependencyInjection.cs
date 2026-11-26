namespace CloudBoardArena.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(
        this IServiceCollection services)
    {
        services.AddSingleton(
            TimeProvider.System);

        // authentication
        services.AddScoped<
            IAuthService,
            AuthService>();

        // player profiles and statistics
        services.AddScoped<
            IPlayerService,
            PlayerService>();

        // friends and blocks
        services.AddScoped<
            ISocialService,
            SocialService>();

        // lobby and room lifecycle
        services.AddScoped<
            IRoomService,
            RoomService>();

        // shared game settlement
        services.AddScoped<
            IGameSettlementService,
            GameSettlementService>();

        // game state, moves and resignation
        services.AddScoped<
            IGameService,
            GameService>();

        // Play vs AI
        services.AddScoped<
            IAiGameService,
            AiGameService>();

        services.AddScoped<
            IMessagingService,
            MessagingService>();

        services.AddScoped<
            INotificationService,
            NotificationService>();

        services.AddScoped<
            IRoomEnrollmentService,
            RoomEnrollmentService>();

        services.AddScoped<
            IInvitationService,
            InvitationService>();

        services.AddScoped<
            IReportService,
            ReportService>();

        services.AddScoped<
            IPasswordRecoveryService,
            PasswordRecoveryService>();

        services.AddScoped<
            IProfilePrivacyService,
            ProfilePrivacyService>();


        return services;
    }

}
