namespace CloudBoardArena.Application.Authentication.Services;

public sealed class AuthService : IAuthService
{
    private const int MaxDeviceInfoLength = 500;
    private const int MaxIpAddressLength = 64;

    private readonly IIdentityService _identityService;
    private readonly ITokenService _tokenService;
    private readonly IRefreshTokenRepository _refreshTokenRepository;
    private readonly IPlayerRepository _playerRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly ICurrentUser _currentUser;
    private readonly TimeProvider _timeProvider;


    public AuthService(
        IIdentityService identityService,
        ITokenService tokenService,
        IRefreshTokenRepository refreshTokenRepository,
        IPlayerRepository playerRepository,
        IUnitOfWork unitOfWork,
        ICurrentUser currentUser,
        TimeProvider timeProvider)
    {
        _identityService = identityService;
        _tokenService = tokenService;
        _refreshTokenRepository = refreshTokenRepository;
        _playerRepository = playerRepository;
        _unitOfWork = unitOfWork;
        _currentUser = currentUser;
        _timeProvider = timeProvider;
    }


    public async Task<AuthSessionResult> RegisterAsync(
        RegisterAuthRequest request,
        AuthSessionContext sessionContext,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(request);
        ArgumentNullException.ThrowIfNull(sessionContext);


        if (string.IsNullOrWhiteSpace(request.UserName))
        {
            throw AppException.BadRequest(
                ErrorCodes.InvalidUsername,
                "Username is required.");
        }

        if (string.IsNullOrWhiteSpace(request.Email))
        {
            throw AppException.BadRequest(
                ErrorCodes.InvalidEmail,
                "Email is required.");
        }

        if (string.IsNullOrWhiteSpace(request.Password))
        {
            throw AppException.BadRequest(
                ErrorCodes.WeakPassword,
                "Password is required.");
        }


        var userName =
            request.UserName.Trim();

        var email =
            request.Email.Trim();


        var existingUserName =
            await _identityService.FindByUserNameAsync(
                userName,
                cancellationToken);

        if (existingUserName is not null)
        {
            throw AppException.Conflict(
                ErrorCodes.UsernameTaken,
                "Username is already in use.");
        }


        var existingEmail =
            await _identityService.FindByEmailAsync(
                email,
                cancellationToken);

        if (existingEmail is not null)
        {
            throw AppException.Conflict(
                ErrorCodes.EmailTaken,
                "Email is already in use.");
        }


        var userId =
            Guid.NewGuid();

        var now =
            _timeProvider.GetUtcNow();


        return await _unitOfWork.ExecuteInTransactionAsync(
            async transactionCancellationToken =>
            {
                var createResult =
                    await _identityService.CreateUserAsync(
                        userId,
                        userName,
                        email,
                        request.Password,
                        now,
                        transactionCancellationToken);

                if (!createResult.Succeeded)
                {
                    ThrowCreateUserFailure(
                        createResult);
                }


                var roleResult =
                    await _identityService.AddToRoleAsync(
                        userId,
                        AppRoles.Player,
                        transactionCancellationToken);

                if (!roleResult.Succeeded)
                {
                    throw new InvalidOperationException(
                        $"Failed to assign the {AppRoles.Player} role: " +
                        BuildIdentityErrorMessage(roleResult));
                }


                await _playerRepository.AddProfileAsync(
                    new PlayerProfile(
                        userId,
                        userName,
                        now),
                    transactionCancellationToken);


                await _playerRepository.AddStatsAsync(
                    new PlayerStats(
                        userId,
                        now),
                    transactionCancellationToken);


                await _playerRepository.AddRatingAsync(
                    new PlayerRating(
                        userId,
                        PlayerRating.DefaultInitialRating,
                        now),
                    transactionCancellationToken);


                var registeredUser =
                    await _identityService.FindByIdAsync(
                        userId,
                        transactionCancellationToken)
                    ?? throw new InvalidOperationException(
                        "Registered account was not found.");

                var session = await CreateSessionAsync(
                    registeredUser,
                    sessionContext,
                    now,
                    transactionCancellationToken);


                await _unitOfWork.SaveChangesAsync(
                    transactionCancellationToken);


                return session;
            },
            cancellationToken);
    }


    public async Task<AuthSessionResult> LoginAsync(
        LoginAuthRequest request,
        AuthSessionContext sessionContext,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(request);
        ArgumentNullException.ThrowIfNull(sessionContext);


        if (string.IsNullOrWhiteSpace(
                request.UserNameOrEmail) ||
            string.IsNullOrWhiteSpace(
                request.Password))
        {
            throw AppException.Unauthorized(
                ErrorCodes.InvalidCredentials,
                "Username/email or password is incorrect.");
        }


        var user =
            await FindLoginUserAsync(
                request.UserNameOrEmail.Trim(),
                cancellationToken);


        if (user is null)
        {
            throw AppException.Unauthorized(
                ErrorCodes.InvalidCredentials,
                "Username/email or password is incorrect.");
        }


        var passwordResult =
            await _identityService.CheckPasswordAsync(
                user.UserId,
                request.Password,
                cancellationToken);


        if (passwordResult.IsLockedOut)
        {
            throw AppException.Unauthorized(
                ErrorCodes.AccountLocked,
                "The account is temporarily locked.");
        }


        if (!passwordResult.Succeeded)
        {
            throw AppException.Unauthorized(
                ErrorCodes.InvalidCredentials,
                "Username/email or password is incorrect.");
        }


        var now =
            _timeProvider.GetUtcNow();


        var session =
            await CreateSessionAsync(
                user,
                sessionContext,
                now,
                cancellationToken);


        await _unitOfWork.SaveChangesAsync(
            cancellationToken);


        return session;
    }


    public async Task<AuthSessionResult> RefreshAsync(
        string rawRefreshToken,
        AuthSessionContext sessionContext,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(sessionContext);


        if (string.IsNullOrWhiteSpace(
                rawRefreshToken))
        {
            throw AppException.Unauthorized(
                ErrorCodes.RefreshTokenInvalid,
                "Refresh token is missing or invalid.");
        }


        var tokenHash =
            _tokenService.HashRefreshToken(
                rawRefreshToken);

        var now =
            _timeProvider.GetUtcNow();


        return await _unitOfWork.ExecuteInTransactionAsync(
            async transactionCancellationToken =>
            {
                var existingToken =
                    await _refreshTokenRepository
                        .GetByTokenHashForUpdateAsync(
                            tokenHash,
                            transactionCancellationToken);


                if (existingToken is null)
                {
                    throw AppException.Unauthorized(
                        ErrorCodes.RefreshTokenInvalid,
                        "Refresh token is invalid.");
                }


                if (existingToken.RevokedAt.HasValue)
                {
                    throw AppException.Unauthorized(
                        ErrorCodes.RefreshTokenRevoked,
                        "Refresh token has been revoked.");
                }


                if (existingToken.IsExpired(now))
                {
                    throw AppException.Unauthorized(
                        ErrorCodes.RefreshTokenExpired,
                        "Refresh token has expired.");
                }


                var user =
                    await _identityService.FindByIdAsync(
                        existingToken.UserId,
                        transactionCancellationToken);

                if (user.IsDeleted
                    || string.IsNullOrWhiteSpace(
                        existingToken.SessionVersion)
                    || !string.Equals(
                        existingToken.SessionVersion,
                        user.SessionVersion,
                        StringComparison.Ordinal))
                {
                    throw AppException.Unauthorized(
                        ErrorCodes.RefreshTokenRevoked,
                        "This session is no longer valid.");
                }


                if (user is null)
                {
                    throw AppException.Unauthorized(
                        ErrorCodes.RefreshTokenInvalid,
                        "Refresh token is invalid.");
                }


                var roles =
                    await _identityService.GetRolesAsync(
                        user.UserId,
                        transactionCancellationToken);


                var accessToken =
                    _tokenService.CreateAccessToken(
                        user.UserId,
                        user.UserName,
                        user.Email,
                        roles,
                        now,
                        user.SessionVersion);


                var replacementToken =
                    _tokenService.CreateRefreshToken(
                        now);

                var replacementTokenId =
                    Guid.NewGuid();


                existingToken.ReplacedWith(
                    replacementTokenId,
                    now);


                await _refreshTokenRepository.AddAsync(
                    new RefreshToken(
                        replacementTokenId,
                        user.UserId,
                        replacementToken.TokenHash,
                        replacementToken.ExpiresAt,
                        now,
                        NormalizeOptional(
                            sessionContext.DeviceInfo,
                            MaxDeviceInfoLength),
                        NormalizeOptional(
                            sessionContext.IpAddress,
                            MaxIpAddressLength),
                        user.SessionVersion),
                    transactionCancellationToken);


                await _unitOfWork.SaveChangesAsync(
                    transactionCancellationToken);


                return new AuthSessionResult(
                    new AuthUserResult(
                        user.UserId,
                        user.UserName,
                        user.Email,
                        roles),
                    accessToken.AccessToken,
                    accessToken.ExpiresAt,
                    replacementToken.RawToken,
                    replacementToken.ExpiresAt);
            },
            cancellationToken);
    }


    public async Task LogoutAsync(
        string rawRefreshToken,
        CancellationToken cancellationToken = default)
    {
        EnsureAuthenticated();


        if (string.IsNullOrWhiteSpace(
                rawRefreshToken))
        {
            return;
        }


        var tokenHash =
            _tokenService.HashRefreshToken(
                rawRefreshToken);

        var now =
            _timeProvider.GetUtcNow();


        await _unitOfWork.ExecuteInTransactionAsync(
            async transactionCancellationToken =>
            {
                var refreshToken =
                    await _refreshTokenRepository
                        .GetByTokenHashForUpdateAsync(
                            tokenHash,
                            transactionCancellationToken);


                if (refreshToken is null ||
                    refreshToken.UserId != _currentUser.UserId)
                {
                    return;
                }


                refreshToken.Revoke(
                    now);


                await _unitOfWork.SaveChangesAsync(
                    transactionCancellationToken);
            },
            cancellationToken);
    }

    public async Task LogoutAllAsync(
        CancellationToken cancellationToken = default
    )
    {
        EnsureAuthenticated();
        var userId = _currentUser.UserId;
        var now = _timeProvider.GetUtcNow();

        await _unitOfWork.ExecuteInTransactionAsync(
            async ct =>
            {
                var result = await _identityService
                    .RotateSessionVersionAsync(userId, ct);

                if (!result.Succeeded)
                {
                    throw AppException.Conflict(
                        ErrorCodes.ResourceConflict,
                        "Unable to revoke all account sessions.");
                }
                var activeTokens =
                    await _refreshTokenRepository
                        .GetActiveByUserAsync(userId, now, ct);
                
                foreach (var token in activeTokens)
                {
                    token.Revoke(now);
                }

                await _unitOfWork.SaveChangesAsync(ct);
            },
            cancellationToken

        );
    }


    public async Task<AuthUserResult> GetCurrentUserAsync(
        CancellationToken cancellationToken = default)
    {
        EnsureAuthenticated();


        var user =
            await _identityService.FindByIdAsync(
                _currentUser.UserId,
                cancellationToken);


        if (user is null)
        {
            throw AppException.Unauthorized(
                ErrorCodes.Unauthorized,
                "Authenticated user could not be found.");
        }


        var roles =
            await _identityService.GetRolesAsync(
                user.UserId,
                cancellationToken);


        return new AuthUserResult(
            user.UserId,
            user.UserName,
            user.Email,
            roles);
    }


    private async Task<AuthSessionResult> CreateSessionAsync(
        IdentityUserInfo user,
        AuthSessionContext sessionContext,
        DateTimeOffset now,
        CancellationToken cancellationToken)
    {
        var roles =
            await _identityService.GetRolesAsync(
                user.UserId,
                cancellationToken);

        var accessToken =
            _tokenService.CreateAccessToken(
                user.UserId,
                user.UserName,
                user.Email,
                roles,
                now,
                user.SessionVersion);

        var refreshToken =
            _tokenService.CreateRefreshToken(
                now);

        await _refreshTokenRepository.AddAsync(
            new RefreshToken(
                Guid.NewGuid(),
                user.UserId,
                refreshToken.TokenHash,
                refreshToken.ExpiresAt,
                now,
                NormalizeOptional(
                    sessionContext.DeviceInfo,
                    MaxDeviceInfoLength),
                NormalizeOptional(
                    sessionContext.IpAddress,
                    MaxIpAddressLength),
                user.SessionVersion),
            cancellationToken);

        return new AuthSessionResult(
            new AuthUserResult(
                user.UserId,
                user.UserName,
                user.Email,
                roles),
            accessToken.AccessToken,
            accessToken.ExpiresAt,
            refreshToken.RawToken,
            refreshToken.ExpiresAt);
    }


    private async Task<IdentityUserInfo> FindLoginUserAsync(
        string userNameOrEmail,
        CancellationToken cancellationToken)
    {
        if (userNameOrEmail.Contains('@'))
        {
            var emailUser =
                await _identityService.FindByEmailAsync(
                    userNameOrEmail,
                    cancellationToken);

            if (emailUser is not null)
            {
                return emailUser;
            }
        }


        return await _identityService.FindByUserNameAsync(
            userNameOrEmail,
            cancellationToken);
    }


    private void EnsureAuthenticated()
    {
        if (!_currentUser.IsAuthenticated ||
            _currentUser.UserId == Guid.Empty)
        {
            throw AppException.Unauthorized(
                ErrorCodes.Unauthorized,
                "Authentication is required.");
        }
    }


    private static void ThrowCreateUserFailure(
        IdentityOperationResult result)
    {
        if (HasIdentityError(
                result,
                "DuplicateUserName"))
        {
            throw AppException.Conflict(
                ErrorCodes.UsernameTaken,
                "Username is already in use.");
        }


        if (HasIdentityError(
                result,
                "DuplicateEmail"))
        {
            throw AppException.Conflict(
                ErrorCodes.EmailTaken,
                "Email is already in use.");
        }


        if (HasIdentityError(
                result,
                "InvalidUserName"))
        {
            throw AppException.BadRequest(
                ErrorCodes.InvalidUsername,
                BuildIdentityErrorMessage(result));
        }


        if (HasIdentityError(
                result,
                "InvalidEmail"))
        {
            throw AppException.BadRequest(
                ErrorCodes.InvalidEmail,
                BuildIdentityErrorMessage(result));
        }


        if (result.Errors.Any(
                error =>
                    error.Code.StartsWith(
                        "Password",
                        StringComparison.OrdinalIgnoreCase)))
        {
            throw AppException.BadRequest(
                ErrorCodes.WeakPassword,
                BuildIdentityErrorMessage(result));
        }


        throw AppException.BadRequest(
            ErrorCodes.RegistrationFailed,
            BuildIdentityErrorMessage(result));
    }


    private static bool HasIdentityError(
        IdentityOperationResult result,
        string code)
    {
        return result.Errors.Any(
            error =>
                string.Equals(
                    error.Code,
                    code,
                    StringComparison.OrdinalIgnoreCase));
    }


    private static string BuildIdentityErrorMessage(
        IdentityOperationResult result)
    {
        var descriptions =
            result.Errors
                .Select(error =>
                    error.Description)
                .Where(description =>
                    !string.IsNullOrWhiteSpace(description))
                .ToArray();


        return descriptions.Length == 0
            ? "Identity operation failed."
            : string.Join(
                " ",
                descriptions);
    }


    private static string NormalizeOptional(
        string value,
        int maxLength)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            return null;
        }


        var normalized =
            value.Trim();


        return normalized.Length <= maxLength
            ? normalized
            : normalized[..maxLength];
    }
}
