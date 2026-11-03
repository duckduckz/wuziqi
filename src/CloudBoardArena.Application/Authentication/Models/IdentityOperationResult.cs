namespace CloudBoardArena.Application.Authentication.Models;

public sealed record IdentityOperationResult(
    bool Succeeded,
    IReadOnlyList<string> Errors
)
{
    public static IdentityOperationResult Success()
    {
        return new IdentityOperationResult(true, Array.Empty<string>());
    }

    public static IdentityOperationResult Failure(IEnumerable<string> errors)
    {
        ArgumentNullException.ThrowIfNull(errors);

        var errorList = errors
            .Where(error =>
                !string.IsNullOrWhiteSpace(error))
            .ToArray();

        return new IdentityOperationResult(false, errorList);
    }
}
