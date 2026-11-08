namespace CloudBoardArena.Api.Security;

public sealed class CookieOriginGuardMiddleware
{
    private readonly RequestDelegate _next;
    private readonly IConfiguration _configuration;

    public CookieOriginGuardMiddleware(
        RequestDelegate next,
        IConfiguration configuration)
    {
        _next = next;
        _configuration = configuration;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        var request = context.Request;

        // only check state changing auth requests.
        if (!HttpMethods.IsPost(request.Method)
            || !request.Path.StartsWithSegments("/api/auth"))
        {
            await _next(context);
            return;
        }

        var origin = request.Headers.Origin.ToString();

        var fetchSite =
            request.Headers["Sec-Fetch-Site"].ToString();

        bool allowed;

        if (!string.IsNullOrWhiteSpace(origin))
        {
            var ownOrigin =
                $"{request.Scheme}://{request.Host}";

            var frontendOrigins =
                _configuration
                    .GetSection("Cors:AllowedOrigins")
                    .Get<string[]>()
                ?? Array.Empty<string>();

            // exact origin matching, which no suffix or substring checks.
            allowed =
                string.Equals(
                    origin,
                    ownOrigin,
                    StringComparison.OrdinalIgnoreCase)
                || frontendOrigins.Any(configured =>
                    string.Equals(
                        origin,
                        configured,
                        StringComparison.OrdinalIgnoreCase));
        }
        else
        {
          
            // allow requests with neither header for trusted non-browser API clients.reject cross site and ambiguous same site browser requests.
            allowed =
                string.IsNullOrWhiteSpace(fetchSite)
                || string.Equals(
                    fetchSite,
                    "same-origin",
                    StringComparison.OrdinalIgnoreCase)
                || string.Equals(
                    fetchSite,
                    "none",
                    StringComparison.OrdinalIgnoreCase);
        }

        if (!allowed)
        {
            var problem = ApiProblemFactory.Create(
                context,
                StatusCodes.Status403Forbidden,
                "COOKIE_ORIGIN_FORBIDDEN",
                "This origin is not allowed for authentication requests.");

            await ApiProblemFactory.WriteAsync(
                context,
                problem);

            return;
        }

        await _next(context);
    }
}