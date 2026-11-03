namespace CloudBoardArena.Application.Authentication.Models;

public sealed record IdentityOperationError(
    string Code,
    string Description);


public sealed record IdentityOperationResult(
    bool Succeeded,
    IReadOnlyList<IdentityOperationError> Errors)
{
    public static IdentityOperationResult Success()
    {
        return new IdentityOperationResult(
            true,
            Array.Empty<IdentityOperationError>());
    }


    public static IdentityOperationResult Failure(
        IEnumerable<IdentityOperationError> errors)
    {
        ArgumentNullException.ThrowIfNull(errors);

        return new IdentityOperationResult(
            false,
            errors.ToArray());
    }
}
