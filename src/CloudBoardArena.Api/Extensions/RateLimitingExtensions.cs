namespace CloudBoardArena.Api.Extensions;

public static class RateLimitPolicies
{
    public const string Auth = "auth";
    public const string Refresh = "refresh";
    public const string Chat = "chat";
    public const string DirectMessage = "direct-message";
    public const string Social = "social";
    public const string Invites = "invites";

    public const string Guest = "guest-auth";

}

public static class RateLimitingExtensions
{
    public static IServiceCollection AddApiRateLimiting(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        // read configured limits,
        int GetLimit(string key, int fallback)
        {
            var configured = configuration.GetValue<int?>(
                $"RateLimits:{key}");

            return configured is > 0
                ? configured.Value
                : fallback;
        }

        var generalLimit = GetLimit(
            "GeneralRequestsPerMinute", 600);

        var authLimit = GetLimit(
            "AuthRequestsPerMinute", 8);

        var refreshLimit = GetLimit(
            "RefreshRequestsPerMinute", 30);

        var chatLimit = GetLimit(
            "ChatRequestsPerTenSeconds", 10);

        var dmLimit = GetLimit(
            "DirectMessagesPerThirtySeconds", 20);

        var socialLimit = GetLimit(
            "SocialRequestsPerMinute", 10);

        var inviteLimit = GetLimit(
            "InvitesPerMinute", 10);

        var guestLimit = GetLimit(
            "GuestRequestsPerTenMinutes", 3);

        services.AddRateLimiter(options =>
        {
            options.GlobalLimiter =
                PartitionedRateLimiter.Create<HttpContext, string>(
                    context => FixedWindow(
                        $"global:{ClientKey(context)}",
                        generalLimit,
                        TimeSpan.FromMinutes(1)));

            // login and registration
            options.AddPolicy(
                RateLimitPolicies.Auth,
                context => FixedWindow(
                    $"auth:{IpKey(context)}",
                    authLimit,
                    TimeSpan.FromMinutes(1)));

            // refresh tokens
            options.AddPolicy(
                RateLimitPolicies.Refresh,
                context => FixedWindow(
                    $"refresh:{IpKey(context)}",
                    refreshLimit,
                    TimeSpan.FromMinutes(1)));

            // lobby and game chat
            options.AddPolicy(
                RateLimitPolicies.Chat,
                context => FixedWindow(
                    $"chat:{ClientKey(context)}",
                    chatLimit,
                    TimeSpan.FromSeconds(10)));

            // private messages.
            options.AddPolicy(
                RateLimitPolicies.DirectMessage,
                context => FixedWindow(
                    $"dm:{ClientKey(context)}",
                    dmLimit,
                    TimeSpan.FromSeconds(30)));

            // friend requests.
            options.AddPolicy(
                RateLimitPolicies.Social,
                context => FixedWindow(
                    $"social:{ClientKey(context)}",
                    socialLimit,
                    TimeSpan.FromMinutes(1)));

            // game invitations.
            options.AddPolicy(
                RateLimitPolicies.Invites,
                context => FixedWindow(
                    $"invites:{ClientKey(context)}",
                    inviteLimit,
                    TimeSpan.FromMinutes(1)));



            // Guest session creation.
            options.AddPolicy(
                RateLimitPolicies.Guest,
                context => FixedWindow(
                    $"guest-auth:{IpKey(context)}",
                    guestLimit,
                    TimeSpan.FromMinutes(10)));



            options.RejectionStatusCode =
                StatusCodes.Status429TooManyRequests;

            options.OnRejected = async (context, ct) =>
            {
                var http = context.HttpContext;

                http.Response.StatusCode =
                    StatusCodes.Status429TooManyRequests;

                // here let clients know
                if (context.Lease.TryGetMetadata(
                    MetadataName.RetryAfter,
                    out var retryAfter))
                {
                    http.Response.Headers.RetryAfter =
                        Math.Ceiling(
                            retryAfter.TotalSeconds)
                            .ToString(
                                CultureInfo.InvariantCulture);
                }

                var problem = ApiProblemFactory.Create(
                    http,
                    StatusCodes.Status429TooManyRequests,
                    "RATE_LIMIT_EXCEEDED",
                    "Too many requests. Please try again later.");

                await ApiProblemFactory.WriteAsync(
                    http,
                    problem);
            };
        });

        return services;
    }

    private static RateLimitPartition<string> FixedWindow(
        string key,
        int permitLimit,
        TimeSpan window)
    {
        return RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: key,
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = permitLimit,
                Window = window,
                QueueLimit = 0,
                AutoReplenishment = true
            });
    }

    private static string ClientKey(HttpContext context)
    {
        var userId =
            context.User.FindFirst("sub")?.Value;

        return !string.IsNullOrWhiteSpace(userId)
            ? $"user:{userId}"
            : $"ip:{IpKey(context)}";
    }

    private static string IpKey(HttpContext context)
    {
        return context.Connection.RemoteIpAddress?
            .ToString() ?? "unknown";
    }
}