namespace CloudBoardArena.Api.Errors;

public static class ApiProblemFactory
{
    public static ProblemDetails Create(
        HttpContext context,
        int statusCode,
        string code,
        string detail)
    {
        var problem = new ProblemDetails
        {
            Type = "about:blank",
            Title = ReasonPhrases.GetReasonPhrase(statusCode),
            Status = statusCode,
            Detail = detail,
            Instance = context.Request.Path.Value
        };

        problem.Extensions["code"] = code;

        problem.Extensions["traceId"] =
            context.TraceIdentifier;

        return problem;
    }


    public static ValidationProblemDetails CreateValidation(
        HttpContext context,
        IDictionary<string, string[]> errors)
    {
        var problem = new ValidationProblemDetails(errors)
        {
            Type = "about:blank",
            Title = "Bad Request",
            Status = StatusCodes.Status400BadRequest,
            Detail = "One or more request fields are invalid.",
            Instance = context.Request.Path.Value
        };

        problem.Extensions["code"] =
            ErrorCodes.ValidationFailed;

        problem.Extensions["traceId"] =
            context.TraceIdentifier;

        return problem;
    }


    public static ObjectResult ValidationResponse(
        HttpContext context,
        IDictionary<string, string[]> errors)
    {
        var result = new ObjectResult(
            CreateValidation(context, errors))
        {
            StatusCode = StatusCodes.Status400BadRequest
        };

        result.ContentTypes.Add(
            "application/problem+json");

        return result;
    }


    public static async Task WriteAsync(
        HttpContext context,
        ProblemDetails problem)
    {
        context.Response.StatusCode =
            problem.Status
            ?? StatusCodes.Status500InternalServerError;

        await context.Response.WriteAsJsonAsync(
            problem,
            options: (System.Text.Json.JsonSerializerOptions?)null,
            contentType: "application/problem+json",
            cancellationToken: context.RequestAborted);
    }
}
