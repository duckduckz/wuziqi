namespace CloudBoardArena.Application.Authentication.Abstractions;

public interface IIdentityService
{
    Task<IdentityUserInfo> FindByIdAsync(
        Guid userId,
        CancellationToken cancellationToken = default
    );

    Task<IdentityUserInfo> FindByEmailAsync(
        string email,
        CancellationToken cancellationToken = default
    );

    Task<IdentityUserInfo> FindByUserNameAsync(
        string userName,
        CancellationToken cancellationToken = default
    );

    Task<IdentityOperationResult> CreateUserAsync(
        Guid userId,
        string userName,
        string email,
        string password,
        DateTimeOffset createdAt,
        CancellationToken cancellationToken = default);

    Task<bool> CheckPasswordAsync(
        Guid userId,
        string password,
        CancellationToken cancellationToken = default
    );

    Task<IReadOnlyList<string>> GetRolesAsync(
        Guid userId,
        CancellationToken cancellationToken = default);

    Task<IdentityOperationResult> EnsureRoleExistAsync(
        string role,
        CancellationToken cancellationToken = default
    );

    Task<IdentityOperationResult> AddToRoleAsync(
        Guid userId,
        string role,
        CancellationToken cancellationToken = default
    );
}
