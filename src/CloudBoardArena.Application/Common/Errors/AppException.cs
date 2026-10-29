namespace CloudBoardArena.Application.Common.Errors;

public sealed class AppException : Exception
{
    public string Code { get; }

    public int StatusCode { get; }


    public AppException(
        string code,
        string message,
        int statusCode)
        : base(message)
    {
        if (string.IsNullOrWhiteSpace(code))
        {
            throw new ArgumentException(
                "Application error code cannot be empty.",
                nameof(code));
        }

        if (string.IsNullOrWhiteSpace(message))
        {
            throw new ArgumentException(
                "Application error message cannot be empty.",
                nameof(message));
        }

        if (statusCode < 400 || statusCode > 599)
        {
            throw new ArgumentOutOfRangeException(
                nameof(statusCode),
                "Application error status code must be between 400 and 599.");
        }

        Code = code;
        StatusCode = statusCode;
    }


    public static AppException BadRequest(
        string code,
        string message)
    {
        return new AppException(
            code,
            message,
            AppStatusCodes.BadRequest);
    }


    public static AppException Unauthorized(
        string code,
        string message)
    {
        return new AppException(
            code,
            message,
            AppStatusCodes.Unauthorized);
    }


    public static AppException Forbidden(
        string code,
        string message)
    {
        return new AppException(
            code,
            message,
            AppStatusCodes.Forbidden);
    }


    public static AppException NotFound(
        string code,
        string message)
    {
        return new AppException(
            code,
            message,
            AppStatusCodes.NotFound);
    }


    public static AppException Conflict(
        string code,
        string message)
    {
        return new AppException(
            code,
            message,
            AppStatusCodes.Conflict);
    }
}
