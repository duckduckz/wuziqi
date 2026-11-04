namespace CloudBoardArena.Application.Common.Errors;

public static class AppStatusCodes
{
    public const int BadRequest = 400;
    public const int Unauthorized = 401;
    public const int Forbidden = 403;
    public const int NotFound = 404;
    public const int Conflict = 409;

    public const string ValidationFailed =
        "VALIDATION_FAILED";

    public const string InvalidPagination =
        "INVALID_PAGINATION";

    public const string ConcurrencyConflict =
        "CONCURRENCY_CONFLICT";

    public const string ResourceConflict =
        "RESOURCE_CONFLICT";

    public const string EndpointNotFound =
        "ENDPOINT_NOT_FOUND";

    public const string InternalServerError =
        "INTERNAL_SERVER_ERROR";
}
