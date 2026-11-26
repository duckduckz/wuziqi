namespace CloudBoardArena.Domain.Player;

public sealed class PlayerProfile
{
    public const int MaxDisplayNameLength = 100;
    public const int MaxAvatarUrlLength = 1000;
    public const int MaxBioLength = 500;

    public Guid UserId { get; private set; }
    public string DisplayName { get; private set; }
    public string AvatarUrl { get; private set; }
    public string Bio { get; private set; }
    public DateTimeOffset CreatedAt { get; private set; }
    public DateTimeOffset? UpdatedAt { get; private set; }
    public bool ShowBio { get; private set; } = true;
    public bool ShowJoinedDate { get; private set; } = true;
    public bool ShowMatchHistory { get; private set; } = true;
    public bool ShowRatingHistory { get; private set; } = true;

    private PlayerProfile()
    {

    }

    public PlayerProfile(Guid userId, string displayName, DateTimeOffset createdAt)
    {
        if (userId == Guid.Empty)
        {
            throw new ArgumentException(
                "user id cannot be empty",
                nameof(userId)
            );
        }

        ValidateDisplayName(displayName);

        UserId = userId;
        CreatedAt = createdAt;
        DisplayName = NormalizeOptionalText(displayName);

    }

    public void Update(string displayName, string bio, string avatarUrl, DateTimeOffset now)
    {
        ValidateDisplayName(displayName);
        ValidateBio(bio);
        ValidateAvatarUrl(avatarUrl);

        DisplayName = NormalizeOptionalText(displayName);
        Bio = NormalizeOptionalText(bio);
        AvatarUrl = NormalizeOptionalText(avatarUrl);

        UpdatedAt = now;
    }

    private static void ValidateDisplayName(string displayName)
    {
        if (displayName is null)
        {
            return;
        }
        var normalized = displayName.Trim();

        if (normalized.Length > MaxDisplayNameLength)
        {
            throw new ArgumentException(
                $"display name cannot exceed {MaxDisplayNameLength} characters",
                nameof(displayName)
            );
        }
    }

    private static string NormalizeOptionalText(string value)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            return null;
        }
        return value.Trim();
    }



    private static void ValidateBio(string bio)
    {
        if (bio is null)
        {
            return;
        }
        if (bio.Trim().Length > MaxBioLength)
        {
            throw new ArgumentException(
                $"bio cannot exceed {MaxBioLength} characters",
                nameof(bio)
            );
        }
    }

    private static void ValidateAvatarUrl(string avatarUrl)
    {
        if (avatarUrl is null)
        {
            return;
        }
        if (avatarUrl.Trim().Length > MaxAvatarUrlLength)
        {
            throw new ArgumentException(
                $"avatar url cannot exceed {MaxAvatarUrlLength} characters",
                nameof(avatarUrl)
            );
        }
    }

    public void UpdatePrivacy(
        bool showBio,
        bool showJoinedDate,
        bool showMatchHistory,
        bool showRatingHistory,
        DateTimeOffset now)
    {
        ShowBio = showBio;
        ShowJoinedDate = showJoinedDate;
        ShowMatchHistory = showMatchHistory;
        ShowRatingHistory = showRatingHistory;

        UpdatedAt = now;
    }
}
