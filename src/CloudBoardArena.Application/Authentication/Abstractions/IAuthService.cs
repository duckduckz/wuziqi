namespace CloudBoardArena.Application.Authentication.Abstractions;

public interface IAuthService
{
    Task<AuthSessionResult> RegisterAsync(
        RegisterAuthRequest request,
        AuthSessionContext sessionContext,
        CancellationToken cancellationToken = default);


    Task<AuthSessionResult> LoginAsync(
        LoginAuthRequest request,
        AuthSessionContext sessionContext,
        CancellationToken cancellationToken = default);


    Task<AuthSessionResult> RefreshAsync(
        string rawRefreshToken,
        AuthSessionContext sessionContext,
        CancellationToken cancellationToken = default);


    Task LogoutAsync(
        string rawRefreshToken,
        CancellationToken cancellationToken = default);


    Task LogoutAllAsync(
        CancellationToken cancellationToken = default);



    Task<AuthUserResult> GetCurrentUserAsync(
        CancellationToken cancellationToken = default);
}
