namespace CloudBoardArena.Infrastructure.Authentication;

public sealed class JwtTokenService : ITokenService
{
    private const int RefreshTokenByteLength = 64;

    private readonly JwtOptions _options;
    private readonly SigningCredentials _signingCredentials;


    public JwtTokenService(
        JwtOptions options)
    {
        ArgumentNullException.ThrowIfNull(options);

        _options = options;

        var signingKeyBytes =
            Convert.FromBase64String(
                _options.SigningKey);

        var securityKey =
            new SymmetricSecurityKey(
                signingKeyBytes);

        _signingCredentials =
            new SigningCredentials(
                securityKey,
                SecurityAlgorithms.HmacSha256);
    }


    public AccessTokenResult CreateAccessToken(
        Guid userId,
        string userName,
        string email,
        IReadOnlyCollection<string> roles,
        DateTimeOffset now,
        string sessionVersion)
    {
        if (userId == Guid.Empty)
        {
            throw new ArgumentException(
                "User id cannot be empty.",
                nameof(userId));
        }

        if (string.IsNullOrWhiteSpace(userName))
        {
            throw new ArgumentException(
                "User name cannot be empty.",
                nameof(userName));
        }

        if (string.IsNullOrWhiteSpace(email))
        {
            throw new ArgumentException(
                "Email cannot be empty.",
                nameof(email));
        }

        if (string.IsNullOrWhiteSpace(sessionVersion))
        {
            throw new ArgumentException(
                "Session version is required.",
                nameof(sessionVersion));
        }

        ArgumentNullException.ThrowIfNull(roles);


        var expiresAt =
            now.AddMinutes(
                _options.AccessTokenMinutes);


        var claims =
            new List<Claim>
            {
                new(
                    JwtRegisteredClaimNames.Sub,
                    userId.ToString()),

                new(
                    JwtRegisteredClaimNames.UniqueName,
                    userName),

                new(
                    JwtRegisteredClaimNames.Email,
                    email),

                new(
                    JwtRegisteredClaimNames.Jti,
                    Guid.NewGuid().ToString()),

                new(
                    AccountSessionVersion.ClaimName,
                    sessionVersion),


            };


        foreach (
            var role in roles
                .Where(role =>
                    !string.IsNullOrWhiteSpace(role))
                .Distinct(StringComparer.Ordinal))
        {
            claims.Add(
                new Claim(
                    ClaimTypes.Role,
                    role));
        }


        var jwt =
            new JwtSecurityToken(
                issuer: _options.Issuer,
                audience: _options.Audience,
                claims: claims,
                notBefore: now.UtcDateTime,
                expires: expiresAt.UtcDateTime,
                signingCredentials: _signingCredentials);


        var handler =
            new JwtSecurityTokenHandler();


        var accessToken =
            handler.WriteToken(jwt);


        return new AccessTokenResult(
            accessToken,
            expiresAt);
    }

    public RefreshTokenResult CreateRefreshToken(
        DateTimeOffset now)
    {
        var randomBytes =
            RandomNumberGenerator.GetBytes(
                RefreshTokenByteLength);

        var rawToken =
            Convert.ToHexString(
                randomBytes);

        var tokenHash =
            HashRefreshToken(
                rawToken);

        var expiresAt =
            now.AddDays(
                _options.RefreshTokenDays);


        return new RefreshTokenResult(
            rawToken,
            tokenHash,
            expiresAt);
    }


    public string HashRefreshToken(
        string rawToken)
    {
        if (string.IsNullOrWhiteSpace(rawToken))
        {
            throw new ArgumentException(
                "Refresh token cannot be empty.",
                nameof(rawToken));
        }


        var tokenBytes =
            Encoding.UTF8.GetBytes(
                rawToken);

        var hashBytes =
            SHA256.HashData(
                tokenBytes);


        return Convert.ToHexString(
            hashBytes);
    }
}
