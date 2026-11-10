namespace CloudBoardArena.Application.Authentication.Services;

public sealed class PasswordRecoveryService
    : IPasswordRecoveryService
{
    private readonly IIdentityService _identity;
    private readonly IPasswordResetEmailSender _emailSender;
    private readonly IRefreshTokenRepository _tokens;
    private readonly IUnitOfWork _unitOfWork;
    private readonly TimeProvider _clock;

    public PasswordRecoveryService(
        IIdentityService identity,
        IPasswordResetEmailSender emailSender,
        IRefreshTokenRepository tokens,
        IUnitOfWork unitOfWork,
        TimeProvider clock)
    {
        _identity = identity;
        _emailSender = emailSender;
        _tokens = tokens;
        _unitOfWork = unitOfWork;
        _clock = clock;
    }

    public async Task RequestResetAsync(
        string email,
        CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(email))
        {
            return;
        }

        var user = await _identity.FindByEmailAsync(
            email.Trim(),
            ct);

        if (user is null)
        {
            // no reveal no matter an account exists or not.
            return;
        }

        var token =
            await _identity.GeneratePasswordResetTokenAsync(
                user.UserId,
                ct);

        await _emailSender.SendPasswordResetEmailAsync(
            user.Email,
            token,
            ct);
    }

    public async Task ResetPasswordAsync(
        string email,
        string token,
        string newPassword,
        CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(email)
            || string.IsNullOrWhiteSpace(token)
            || string.IsNullOrWhiteSpace(newPassword))
        {
            throw AppException.BadRequest(
                ErrorCodes.ValidationFailed,
                "Invalid password reset request.");
        }

        var user = await _identity.FindByEmailAsync(
            email.Trim(),
            ct);

        if (user is null)
        {
            throw AppException.BadRequest(
                ErrorCodes.ValidationFailed,
                "Invalid or expired reset token.");
        }

        await _unitOfWork.ExecuteInTransactionAsync(
            async transactionCt =>
            {
                var result = await _identity.ResetPasswordAsync(
                    user.UserId,
                    token,
                    newPassword,
                    transactionCt);

                if (!result.Succeeded)
                {

                    throw AppException.BadRequest(
                        ErrorCodes.ValidationFailed,
                        "Invalid reset token or password.");
                }

                var now = _clock.GetUtcNow();

                var activeTokens =
                    await _tokens.GetActiveByUserAsync(
                        user.UserId,
                        now,
                        transactionCt);

                foreach (var refreshToken in activeTokens)
                {
                    refreshToken.Revoke(now);
                }

                await _unitOfWork.SaveChangesAsync(
                    transactionCt);
            },
            ct);
    }
}