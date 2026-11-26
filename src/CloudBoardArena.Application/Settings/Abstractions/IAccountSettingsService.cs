namespace CloudBoardArena.Application.Settings.Abstractions;

public interface IAccountSettingsService
{
    Task ChangePasswordAsync(
        string currentPassword,
        string newPassword,
        CancellationToken ct = default);

    Task RequestEmailChangeAsync(
        string currentPassword,
        string newEmail,
        CancellationToken ct = default);

    Task ConfirmEmailChangeAsync(
        string currentPassword,
        string newEmail,
        string token,
        CancellationToken ct = default);

    Task DeleteAccountAsync(
        string currentPassword,
        string confirmation,
        CancellationToken ct = default);
}