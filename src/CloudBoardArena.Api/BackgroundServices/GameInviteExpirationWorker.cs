namespace CloudBoardArena.Api.BackgroundServices;

public sealed class GameInviteExpirationWorker
    : BackgroundService
{
    private readonly IServiceScopeFactory _scopeFactory;

    private readonly ILogger<GameInviteExpirationWorker> _logger;

    public GameInviteExpirationWorker(
        IServiceScopeFactory scopeFactory,
        ILogger<GameInviteExpirationWorker> logger)
    {
        _scopeFactory = scopeFactory;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(
        CancellationToken stoppingToken)
    {
        using var timer = new PeriodicTimer(
            TimeSpan.FromMinutes(1));

        // Process once at startup, then once per minute.
        await ExpireOnceSafelyAsync(stoppingToken);

        while (await timer.WaitForNextTickAsync(stoppingToken))
        {
            await ExpireOnceSafelyAsync(stoppingToken);
        }
    }

    private async Task ExpireOnceSafelyAsync(
        CancellationToken ct)
    {
        try
        {
            using var scope = _scopeFactory.CreateScope();

            var service =
                scope.ServiceProvider
                    .GetRequiredService<IInvitationService>();

            var count = await service.ExpireDueAsync(
                take: 100,
                ct: ct);

            if (count > 0)
            {
                _logger.LogInformation(
                    "Expired {Count} game invitations.",
                    count);
            }
        }
        catch (OperationCanceledException)
            when (ct.IsCancellationRequested)
        {
            // Normal application shutdown.
        }
        catch (Exception ex)
        {
            _logger.LogError(
                ex,
                "Failed to process expired invitations.");
        }
    }
}
