namespace CloudBoardArena.Application.Authentication.Abstractions;

public interface IPasswordResetEmailSender
{
    Task SendPasswordResetEmailAsync(
        string email,
        string token,
        CancellationToken ct = default);
}