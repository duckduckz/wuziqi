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


    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (OperationCanceledException)
            when (context.RequestAborted.IsCancellationRequested)
        {
            // client disconnected or canceled the request.
            // there is no response to send.
        }
        catch (AppException exception)
        {
            if (context.Response.HasStarted)
            {
                throw;
            }

            await WriteProblemAsync(
                context,
                exception.StatusCode,
                exception.Code,
                exception.Message);
        }
        catch (DbUpdateConcurrencyException exception)
        {
            if (context.Response.HasStarted)
            {
                throw;
            }

            _logger.LogWarning(
                exception,
                "EF concurrency conflict at {Path}",
                context.Request.Path);

            await WriteProblemAsync(
                context,
                StatusCodes.Status409Conflict,
                ErrorCodes.ConcurrencyConflict,
                "The resource was changed by another request. "
                + "Reload the latest state and try again.");
        }
        catch (DbUpdateException exception)
            when (IsUniqueViolation(exception))
        {
            if (context.Response.HasStarted)
            {
                throw;
            }

            var postgresException =
                (PostgresException)exception.InnerException!;

            _logger.LogWarning(
                "Unique constraint conflict: {Constraint}",
                postgresException.ConstraintName);

            var (code, detail) =
                MapUniqueViolation(
                    postgresException.ConstraintName);

            await WriteProblemAsync(
                context,
                StatusCodes.Status409Conflict,
                code,
                detail);
        }
        catch (Exception exception)
        {
            if (context.Response.HasStarted)
            {
                throw;
            }

            _logger.LogError(
                exception,
                "Unhandled exception during {Method} {Path}",
                context.Request.Method,
                context.Request.Path);

            await WriteProblemAsync(
                context,
                StatusCodes.Status500InternalServerError,
                ErrorCodes.InternalServerError,
                "An unexpected server error occurred.");
        }
    }


    private static bool IsUniqueViolation(
        DbUpdateException exception)
    {
        return exception.InnerException is PostgresException
        {
            SqlState: PostgresErrorCodes.UniqueViolation
        };
    }


    private static (string Code, string Detail)
        MapUniqueViolation(string? constraintName)
    {
        return constraintName switch
        {
            "UserNameIndex" =>
                (
                    ErrorCodes.UsernameTaken,
                    "Username is already in use."
                ),

            "IX_Friendships_UserAId_UserBId" =>
                (
                    ErrorCodes.AlreadyFriends,
                    "These users are already friends."
                ),

            "IX_RoomPlayers_RoomId_UserId" =>
                (
                    ErrorCodes.AlreadyInRoom,
                    "This player is already in the room."
                ),

            "IX_Moves_GameId_Row_Column" =>
                (
                    ErrorCodes.CellOccupied,
                    "This board position is already occupied."
                ),

            "IX_Moves_GameId_MoveNumber" =>
                (
                    ErrorCodes.MoveConflict,
                    "Another move has already been recorded."
                ),

            "UX_RoomPlayers_OneActiveRoomPerUser" =>
                (
                    ErrorCodes.AlreadyInRoom,
                    "You must leave your current room before joining another."
                ),

            _ =>
                (
                    ErrorCodes.ResourceConflict,
                    "The requested operation conflicts "
                    + "with existing data."
                )
        };
    }


    private static async Task WriteProblemAsync(
        HttpContext context,
        int statusCode,
        string code,
        string detail)
    {
        context.Response.Clear();

        var problem = ApiProblemFactory.Create(
            context,
            statusCode,
            code,
            detail);

        await ApiProblemFactory.WriteAsync(
            context,
            problem);
    }
}
