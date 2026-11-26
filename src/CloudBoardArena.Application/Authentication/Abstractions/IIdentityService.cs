namespace CloudBoardArena.Application.Authentication.Abstractions;

public interface IIdentityService
{
    Task<IdentityUserInfo> FindByIdAsync(
        Guid userId,
        CancellationToken cancellationToken = default);


    Task<IdentityUserInfo> FindByEmailAsync(
        string email,
        CancellationToken cancellationToken = default);


    Task<IdentityUserInfo> FindByUserNameAsync(
        string userName,
        CancellationToken cancellationToken = default);


    Task<IdentityOperationResult> CreateUserAsync(
        Guid userId,
        string userName,
        string email,
        string password,
        DateTimeOffset createdAt,
        CancellationToken cancellationToken = default);


    Task<PasswordCheckResult> CheckPasswordAsync(
        Guid userId,
        string password,
        CancellationToken cancellationToken = default);


    Task<IReadOnlyList<string>> GetRolesAsync(
        Guid userId,
        CancellationToken cancellationToken = default);


    Task<IdentityOperationResult> EnsureRoleExistsAsync(
        string role,
        CancellationToken cancellationToken = default);


    Task<IdentityOperationResult> AddToRoleAsync(
        Guid userId,
        string role,
        CancellationToken cancellationToken = default);

    Task<string> GeneratePasswordResetTokenAsync(
        Guid userId,
        CancellationToken cancellationToken = default);

    Task<IdentityOperationResult> ResetPasswordAsync(
        Guid userId,
        string token,
        string newPassword,
        CancellationToken cancellationToken = default);

    Task<IdentityOperationResult> RotateSessionVersionAsync(
        Guid userId,
        CancellationToken ct = default);
}
