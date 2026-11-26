namespace CloudBoardArena.Infrastructure.Identity;

public sealed partial class AccountSettingsService
    : IAccountSettingsService
{
    private readonly UserManager<ApplicationUser> _users;
    private readonly SignInManager<ApplicationUser> _signIn;
    private readonly ApplicationDbContext _db;
    private readonly ICurrentUser _currentUser;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IEmailChangeSender _emailSender;
    private readonly TimeProvider _clock;
    private readonly IConfiguration _configuration;

    public AccountSettingsService(
        UserManager<ApplicationUser> users,
        SignInManager<ApplicationUser> signIn,
        ApplicationDbContext db,
        ICurrentUser currentUser,
        IUnitOfWork unitOfWork,
        IEmailChangeSender emailSender,
        TimeProvider clock,
        IConfiguration configuration)
    {
        _users = users;
        _signIn = signIn;
        _db = db;
        _currentUser = currentUser;
        _unitOfWork = unitOfWork;
        _emailSender = emailSender;
        _clock = clock;
        _configuration = configuration;
    }

    public async Task ChangePasswordAsync(
        string currentPassword,
        string newPassword,
        CancellationToken ct = default)
    {
        var user = await GetRequiredUserAsync(ct);

        await VerifyPasswordAsync(
            user,
            currentPassword,
            ct);

        if (currentPassword == newPassword)
        {
            throw AppException.BadRequest(
                ErrorCodes.ValidationFailed,
                "Choose a different password.");
        }

        await _unitOfWork.ExecuteInTransactionAsync(
            async transactionCt =>
            {
                var result = await _users.ChangePasswordAsync(
                    user,
                    currentPassword,
                    newPassword);

                EnsureSucceeded(
                    result,
                    "Unable to change password.");

                await RevokeSessionsAsync(
                    user,
                    transactionCt);
            },
            ct);
    }

    public async Task RequestEmailChangeAsync(
        string currentPassword,
        string newEmail,
        CancellationToken ct = default)
    {
        var user = await GetRequiredUserAsync(ct);

        await VerifyPasswordAsync(
            user,
            currentPassword,
            ct);

        var email = NormalizeEmail(newEmail);

        await EnsureEmailAvailableAsync(
            user,
            email,
            ct);

        var token = await _users
            .GenerateChangeEmailTokenAsync(
                user,
                email);

        await _emailSender.SendAsync(
            email,
            token,
            ct);
    }

    public async Task ConfirmEmailChangeAsync(
        string currentPassword,
        string newEmail,
        string token,
        CancellationToken ct = default)
    {
        var user = await GetRequiredUserAsync(ct);

        await VerifyPasswordAsync(
            user,
            currentPassword,
            ct);

        var email = NormalizeEmail(newEmail);

        await EnsureEmailAvailableAsync(
            user,
            email,
            ct);

        await _unitOfWork.ExecuteInTransactionAsync(
            async transactionCt =>
            {
                var result = await _users.ChangeEmailAsync(
                    user,
                    email,
                    token.Trim());

                EnsureSucceeded(
                    result,
                    "Invalid or expired verification code.");

                await RevokeSessionsAsync(
                    user,
                    transactionCt);
            },
            ct);
    }

    private async Task<ApplicationUser>
        GetRequiredUserAsync(
            CancellationToken ct)
    {
        ct.ThrowIfCancellationRequested();

        if (!_currentUser.IsAuthenticated
            || _currentUser.UserId == Guid.Empty
            || (!_currentUser.IsInRole(AppRoles.Player)
                && !_currentUser.IsInRole(AppRoles.Admin)))
        {
            throw AppException.Forbidden(
                ErrorCodes.Forbidden,
                "A registered account is required.");
        }

        var user = await _users.FindByIdAsync(
            _currentUser.UserId.ToString());

        if (user is null || user.DeletedAt.HasValue)
        {
            throw AppException.NotFound(
                ErrorCodes.UserNotFound,
                "Account was not found.");
        }

        return user;
    }

    private async Task VerifyPasswordAsync(
        ApplicationUser user,
        string password,
        CancellationToken ct)
    {
        ct.ThrowIfCancellationRequested();

        if (string.IsNullOrEmpty(password))
        {
            throw AppException.BadRequest(
                ErrorCodes.ValidationFailed,
                "Current password is required.");
        }

        var result = await _signIn
            .CheckPasswordSignInAsync(
                user,
                password,
                lockoutOnFailure: true);

        if (!result.Succeeded)
        {
            throw AppException.BadRequest(
                ErrorCodes.ValidationFailed,
                result.IsLockedOut
                    ? "Account is temporarily locked."
                    : "Current password is incorrect.");
        }
    }

    private static string NormalizeEmail(
        string email)
    {
        var normalized = email.Trim();

        if (normalized.Length > 256
            || !new EmailAddressAttribute()
                .IsValid(normalized))
        {
            throw AppException.BadRequest(
                ErrorCodes.InvalidEmail,
                "Enter a valid email address.");
        }

        return normalized;
    }

    private async Task EnsureEmailAvailableAsync(
        ApplicationUser user,
        string email,
        CancellationToken ct)
    {
        ct.ThrowIfCancellationRequested();

        if (string.Equals(
            user.NormalizedEmail,
            _users.NormalizeEmail(email),
            StringComparison.Ordinal))
        {
            throw AppException.BadRequest(
                ErrorCodes.ValidationFailed,
                "Choose a different email address.");
        }

        var existing = await _users
            .FindByEmailAsync(email);

        if (existing is not null
            && existing.Id != user.Id)
        {
            throw AppException.Conflict(
                ErrorCodes.EmailTaken,
                "Email address is already in use.");
        }
    }

    private async Task RevokeSessionsAsync(
        ApplicationUser user,
        CancellationToken ct)
    {
        var result = await _users
            .UpdateSecurityStampAsync(user);

        EnsureSucceeded(
            result,
            "Unable to invalidate account sessions.");

        var now = _clock.GetUtcNow();

        var tokens = await _db.RefreshTokens
            .Where(token =>
                token.UserId == user.Id
                && token.RevokedAt == null
                && token.ExpiresAt > now)
            .ToListAsync(ct);

        foreach (var token in tokens)
        {
            token.Revoke(now);
        }

        await _unitOfWork.SaveChangesAsync(ct);
    }

    private static void EnsureSucceeded(
        IdentityResult result,
        string fallback)
    {
        if (result.Succeeded)
        {
            return;
        }

        var message = string.Join(
            " ",
            result.Errors.Select(
                error => error.Description));

        throw AppException.BadRequest(
            ErrorCodes.ValidationFailed,
            string.IsNullOrWhiteSpace(message)
                ? fallback
                : message);
    }

}