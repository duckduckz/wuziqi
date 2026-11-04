namespace CloudBoardArena.Api.Middleware;

public sealed class ApiExceptionMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ApiExceptionMiddleware> _logger;


    public ApiExceptionMiddleware(
        RequestDelegate next,
        ILogger<ApiExceptionMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }


    public async Task InvokeAsync(
        HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (AppException exception)
        {
            if (context.Response.HasStarted)
            {
                throw;
            }


            context.Response.Clear();

            context.Response.StatusCode =
                exception.StatusCode;

            context.Response.ContentType =
                "application/json";


            await context.Response.WriteAsJsonAsync(
                new ApiErrorResponse(
                    exception.Code,
                    exception.Message));
        }
        catch (Exception exception)
        {
            if (context.Response.HasStarted)
            {
                throw;
            }


            _logger.LogError(
                exception,
                "Unhandled exception while processing {Method} {Path}.",
                context.Request.Method,
                context.Request.Path);


            context.Response.Clear();

            context.Response.StatusCode =
                StatusCodes.Status500InternalServerError;

            context.Response.ContentType =
                "application/json";


            await context.Response.WriteAsJsonAsync(
                new ApiErrorResponse(
                    "INTERNAL_SERVER_ERROR",
                    "An unexpected server error occurred."));
        }
    }
}


public sealed record ApiErrorResponse(
    string Code,
    string Message);
