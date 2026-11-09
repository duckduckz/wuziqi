namespace CloudBoardArena.Api.Middleware;

public sealed class RequestCorrelationMiddleware
{
    private readonly RequestDelegate _next;

    public RequestCorrelationMiddleware(RequestDelegate next)
    {
        _next = next;
    }

    public async Task InvokeAsync(
        HttpContext context,
        ILogger<RequestCorrelationMiddleware> logger)
    {
    
        var correlationId =
            Activity.Current?.TraceId.ToString()
            ?? context.TraceIdentifier;

        context.Response.Headers["X-Correlation-ID"] =
            correlationId;

        using (logger.BeginScope(
            new Dictionary<string, object>
            {
                ["CorrelationId"] = correlationId
            }))
        {
            await _next(context);
        }
    }
}