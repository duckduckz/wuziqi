namespace CloudBoardArena.Application.Authentication.Abstractions;

public interface IPasswordRecoveryService
{
    Task RequestResetAsync(
        string email,
        CancellationToken ct = default);

    Task ResetPasswordAsync(
        string email,
        string token,
        string newPassword,
        CancellationToken ct = default);
}