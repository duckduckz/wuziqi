namespace CloudBoardArena.Infrastructure.Identity;

public sealed class IdentityService : IIdentityService
{
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly SignInManager<ApplicationUser> _signInManager;
    private readonly RoleManager<IdentityRole<Guid>> _roleManager;


    public IdentityService(
        UserManager<ApplicationUser> userManager,
        SignInManager<ApplicationUser> signInManager,
        RoleManager<IdentityRole<Guid>> roleManager)
    {
        _userManager = userManager;
        _signInManager = signInManager;
        _roleManager = roleManager;
    }


    public async Task<IdentityUserInfo?> FindByIdAsync(
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();

        if (userId == Guid.Empty)
        {
            return null;
        }


        var user =
            await _userManager.FindByIdAsync(
                userId.ToString());

        return user is null
            ? null
            : MapUser(user);
    }


    public async Task<IdentityUserInfo?> FindByEmailAsync(
        string email,
        CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();

        if (string.IsNullOrWhiteSpace(email))
        {
            return null;
        }


        var user =
            await _userManager.FindByEmailAsync(
                email.Trim());

        return user is null || user.DeletedAt.HasValue
            ? null
            : MapUser(user);
    }


    public async Task<IdentityUserInfo?> FindByUserNameAsync(
        string userName,
        CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();

        if (string.IsNullOrWhiteSpace(userName))
        {
            return null;
        }


        var user =
            await _userManager.FindByNameAsync(
                userName.Trim());

        return user is null || user.DeletedAt.HasValue
            ? null
            : MapUser(user);
    }


    public async Task<IdentityOperationResult> CreateUserAsync(
        Guid userId,
        string userName,
        string email,
        string password,
        DateTimeOffset createdAt,
        CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();

        if (userId == Guid.Empty)
        {
            throw new ArgumentException(
                "User id cannot be empty.",
                nameof(userId));
        }


        var user =
            new ApplicationUser
            {
                Id = userId,

                UserName =
                    userName?.Trim(),

                Email =
                    email?.Trim(),

                CreatedAt =
                    createdAt
            };


        var result =
            await _userManager.CreateAsync(
                user,
                password);


        return MapResult(
            result);
    }


    public async Task<PasswordCheckResult> CheckPasswordAsync(
        Guid userId,
        string password,
        CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();

        if (userId == Guid.Empty ||
            string.IsNullOrEmpty(password))
        {
            return new PasswordCheckResult(
                false,
                false);
        }


        var user =
            await _userManager.FindByIdAsync(
                userId.ToString());

        if (user is null || user.DeletedAt.HasValue)
        {
            return new PasswordCheckResult(
                false,
                false);
        }


        var result =
            await _signInManager.CheckPasswordSignInAsync(
                user,
                password,
                lockoutOnFailure: true);


        return new PasswordCheckResult(
            result.Succeeded,
            result.IsLockedOut);
    }


    public async Task<IReadOnlyList<string>> GetRolesAsync(
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();

        if (userId == Guid.Empty)
        {
            return Array.Empty<string>();
        }


        var user =
            await _userManager.FindByIdAsync(
                userId.ToString());

        if (user is null)
        {
            return Array.Empty<string>();
        }


        var roles =
            await _userManager.GetRolesAsync(
                user);


        return roles.ToArray();
    }


    public async Task<IdentityOperationResult> EnsureRoleExistsAsync(
        string role,
        CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();

        if (string.IsNullOrWhiteSpace(role))
        {
            throw new ArgumentException(
                "Role cannot be empty.",
                nameof(role));
        }


        var normalizedRole =
            role.Trim();


        if (await _roleManager.RoleExistsAsync(
                normalizedRole))
        {
            return IdentityOperationResult.Success();
        }


        var identityRole =
            new IdentityRole<Guid>
            {
                Id = Guid.NewGuid(),
                Name = normalizedRole
            };


        var result =
            await _roleManager.CreateAsync(
                identityRole);


        return MapResult(
            result);
    }


    public async Task<IdentityOperationResult> AddToRoleAsync(
        Guid userId,
        string role,
        CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();

        if (userId == Guid.Empty)
        {
            throw new ArgumentException(
                "User id cannot be empty.",
                nameof(userId));
        }

        if (string.IsNullOrWhiteSpace(role))
        {
            throw new ArgumentException(
                "Role cannot be empty.",
                nameof(role));
        }


        var user =
            await _userManager.FindByIdAsync(
                userId.ToString());


        if (user is null)
        {
            return IdentityOperationResult.Failure(
                [
                    new IdentityOperationError(
                        "UserNotFound",
                        "User was not found.")
                ]);
        }


        var normalizedRole =
            role.Trim();


        if (await _userManager.IsInRoleAsync(
                user,
                normalizedRole))
        {
            return IdentityOperationResult.Success();
        }


        var result =
            await _userManager.AddToRoleAsync(
                user,
                normalizedRole);


        return MapResult(
            result);
    }


    private static IdentityUserInfo MapUser(
        ApplicationUser user)
    {
        return new IdentityUserInfo(
            user.Id,
            user.UserName ?? string.Empty,
            user.Email ?? string.Empty)
        {
            SessionVersion = AccountSessionVersion.From(
                user.SecurityStamp),

            IsDeleted = user.DeletedAt.HasValue
        };
    }

    public async Task<IdentityOperationResult>
        RotateSessionVersionAsync(
            Guid userId,
            CancellationToken ct = default)
    {
        ct.ThrowIfCancellationRequested();

        var user = await _userManager.FindByIdAsync(
            userId.ToString());

        if (user is null || user.DeletedAt.HasValue)
        {
            return IdentityOperationResult.Failure(
                [
                    new IdentityOperationError(
                    "UserNotFound",
                    "Account was not found.")
                ]);
        }

        var result = await _userManager
            .UpdateSecurityStampAsync(user);

        return MapResult(result);
    }


    private static IdentityOperationResult MapResult(
        IdentityResult result)
    {
        if (result.Succeeded)
        {
            return IdentityOperationResult.Success();
        }


        return IdentityOperationResult.Failure(
            result.Errors.Select(
                error =>
                    new IdentityOperationError(
                        error.Code,
                        error.Description)));
    }

    public async Task<string> GeneratePasswordResetTokenAsync(
        Guid userId,
        CancellationToken ct = default)
    {
        ct.ThrowIfCancellationRequested();

        var user = await _userManager.FindByIdAsync(
            userId.ToString());

        if (user is null)
        {
            throw new InvalidOperationException(
                "Cannot generate a token for a missing user.");
        }

        return await _userManager.GeneratePasswordResetTokenAsync(
            user);
    }

    public async Task<IdentityOperationResult> ResetPasswordAsync(
        Guid userId,
        string token,
        string newPassword,
        CancellationToken ct = default)
    {
        ct.ThrowIfCancellationRequested();

        var user = await _userManager.FindByIdAsync(
            userId.ToString());

        if (user is null)
        {
            return IdentityOperationResult.Failure(
            [
                new IdentityOperationError(
                "InvalidToken",
                "Invalid or expired reset token.")
            ]);
        }

        var result = await _userManager.ResetPasswordAsync(
            user,
            token,
            newPassword);

        return MapResult(result);
    }

}
