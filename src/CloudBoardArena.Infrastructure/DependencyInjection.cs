namespace CloudBoardArena.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        var connectionString =
            configuration.GetConnectionString(
                "DefaultConnection")
            ?? throw new InvalidOperationException(
                "Connection string 'DefaultConnection' was not found.");


        services.AddDbContext<ApplicationDbContext>(
            options =>
            {
                options.UseNpgsql(
                    connectionString);
            });


        ConfigureIdentity(
            services);

        ConfigureAuthentication(
            services,
            configuration);


        services.AddScoped<
            IIdentityService,
            IdentityService>();

        services.AddSingleton<
            ITokenService,
            JwtTokenService>();


        services.AddScoped<
            IUnitOfWork,
            UnitOfWork>();


        services.AddScoped<
            IRoomRepository,
            RoomRepository>();

        services.AddScoped<
            IGameRepository,
            GameRepository>();

        services.AddScoped<
            IAiMatchRepository,
            AiMatchRepository>();

        services.AddScoped<
            IMessagingRepository,
            MessagingRepository>();

        services.AddScoped<
            ISocialRepository,
            SocialRepository>();

        services.AddScoped<
            INotificationRepository,
            NotificationRepository>();

        services.AddScoped<
            IPlayerRepository,
            PlayerRepository>();

        services.AddScoped<
            IRefreshTokenRepository,
            RefreshTokenRepository>();

        services.AddScoped<
            IGameInviteRepository,
            GameInviteRepository>();

        services.AddScoped<
            IReportRepository,
            ReportRepository>();

        services.AddSingleton<
            IRoomPasswordService,
            RoomPasswordService>();

        services.AddScoped<
            IUserPresenceWriter,
            UserPresenceWriter>();

        services.Configure<PasswordResetMailOptions>(
            configuration.GetSection("PasswordResetMail"));

        services.AddTransient<
            IPasswordResetEmailSender,
            SmtpPasswordResetEmailSender>();

        services.AddScoped<
            IMatchmakingService,
            MatchmakingService>();

        services.AddScoped<
            IAccountSettingsService,
            AccountSettingsService>();

        services.AddTransient<
            IEmailChangeSender,
            SmtpEmailChangeSender>();

        return services;
    }


    private static void ConfigureIdentity(
        IServiceCollection services)
    {
        services
            .AddIdentityCore<ApplicationUser>(
                options =>
                {
                    options.User.RequireUniqueEmail = true;

                    // password requirements
                    options.Password.RequiredLength = 8;
                    options.Password.RequiredUniqueChars = 1;

                    options.Password.RequireDigit = false;
                    options.Password.RequireLowercase = false;
                    options.Password.RequireUppercase = false;
                    options.Password.RequireNonAlphanumeric = false;

                    // account lockout
                    options.Lockout.AllowedForNewUsers = true;

                    options.Lockout.MaxFailedAccessAttempts = 5;

                    options.Lockout.DefaultLockoutTimeSpan =
                        TimeSpan.FromMinutes(5);
                })
            .AddRoles<IdentityRole<Guid>>()
            .AddSignInManager()
            .AddEntityFrameworkStores<ApplicationDbContext>()
            .AddDefaultTokenProviders();

        // password reset token lifetime
        services.Configure<DataProtectionTokenProviderOptions>(
            options =>
            {
                options.TokenLifespan = TimeSpan.FromHours(1);
            });
    }


    private static void ConfigureAuthentication(
        IServiceCollection services,
        IConfiguration configuration)
    {
        var jwtOptions =
            ReadJwtOptions(
                configuration);

        var signingKeyBytes =
            ValidateAndGetSigningKey(
                jwtOptions);


        services.AddSingleton(
            jwtOptions);


        services
            .AddAuthentication(
                options =>
                {
                    options.DefaultAuthenticateScheme =
                        JwtBearerDefaults.AuthenticationScheme;

                    options.DefaultChallengeScheme =
                        JwtBearerDefaults.AuthenticationScheme;
                })
            .AddJwtBearer(
                options =>
                {
                    options.MapInboundClaims =
                        false;

                    options.SaveToken =
                        false;

                    options.TokenValidationParameters =
                        new TokenValidationParameters
                        {
                            ValidateIssuer = true,

                            ValidateAudience = true,

                            ValidateLifetime = true,

                            RequireExpirationTime = true,

                            ValidateIssuerSigningKey = true,

                            ValidIssuer =
                                jwtOptions.Issuer,

                            ValidAudience =
                                jwtOptions.Audience,

                            IssuerSigningKey =
                                new SymmetricSecurityKey(
                                    signingKeyBytes),

                            NameClaimType =
                                "unique_name",

                            RoleClaimType =
                                ClaimTypes.Role,

                            ClockSkew =
                                TimeSpan.FromSeconds(30)
                        };

                    options.Events = new JwtBearerEvents
                    {
                        OnMessageReceived = context =>
                        {
                            var accessToken =
                                context.Request.Query["access_token"];

                            var path = context.HttpContext.Request.Path;

                            if (!string.IsNullOrEmpty(accessToken)
                                && path.StartsWithSegments("/hubs"))
                            {
                                context.Token = accessToken;
                            }

                            return Task.CompletedTask;
                        },

                        OnTokenValidated = async context =>
                        {
                            var db = context.HttpContext
                                .RequestServices
                                .GetRequiredService<ApplicationDbContext>();

                            var valid = await AccountSessionVersion
                                .IsValidAsync(
                                    db,
                                    context.Principal,
                                    context.HttpContext.RequestAborted);

                            if (!valid)
                            {
                                context.Fail(
                                    "Account session is no longer valid.");
                            }
                        }
                    };

                });


        services.AddAuthorization(options =>
        {
            options.DefaultPolicy =
                new AuthorizationPolicyBuilder()
                    .RequireAuthenticatedUser()
                    .RequireRole(
                        AppRoles.Player,
                        AppRoles.Admin
                    ).Build();
        });
    }


    private static JwtOptions ReadJwtOptions(
        IConfiguration configuration)
    {
        var section =
            configuration.GetSection(
                JwtOptions.SectionName);


        var accessTokenMinutes =
            int.TryParse(
                section["AccessTokenMinutes"],
                out var accessMinutes)
                    ? accessMinutes
                    : 15;


        var refreshTokenDays =
            int.TryParse(
                section["RefreshTokenDays"],
                out var refreshDays)
                    ? refreshDays
                    : 30;


        var options =
            new JwtOptions
            {
                Issuer =
                    section["Issuer"]
                    ?? string.Empty,

                Audience =
                    section["Audience"]
                    ?? string.Empty,

                SigningKey =
                    section["SigningKey"]
                    ?? string.Empty,

                AccessTokenMinutes =
                    accessTokenMinutes,

                RefreshTokenDays =
                    refreshTokenDays
            };


        if (string.IsNullOrWhiteSpace(
                options.Issuer))
        {
            throw new InvalidOperationException(
                "JWT issuer was not configured.");
        }


        if (string.IsNullOrWhiteSpace(
                options.Audience))
        {
            throw new InvalidOperationException(
                "JWT audience was not configured.");
        }


        if (options.AccessTokenMinutes <= 0)
        {
            throw new InvalidOperationException(
                "JWT access token lifetime must be greater than zero.");
        }


        if (options.RefreshTokenDays <= 0)
        {
            throw new InvalidOperationException(
                "Refresh token lifetime must be greater than zero.");
        }


        return options;
    }


    private static byte[] ValidateAndGetSigningKey(
        JwtOptions options)
    {
        if (string.IsNullOrWhiteSpace(
                options.SigningKey))
        {
            throw new InvalidOperationException(
                "JWT signing key was not configured.");
        }


        byte[] signingKeyBytes;

        try
        {
            signingKeyBytes =
                Convert.FromBase64String(
                    options.SigningKey);
        }
        catch (FormatException exception)
        {
            throw new InvalidOperationException(
                "JWT signing key must be a valid Base64 value.",
                exception);
        }


        if (signingKeyBytes.Length < 32)
        {
            throw new InvalidOperationException(
                "JWT signing key must contain at least 32 bytes.");
        }


        return signingKeyBytes;
    }
}
