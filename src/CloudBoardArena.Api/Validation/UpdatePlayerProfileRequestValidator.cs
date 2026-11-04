namespace CloudBoardArena.Api.Validation;

public sealed class UpdatePlayerProfileRequestValidator
    : AbstractValidator<UpdatePlayerProfileRequest>
{
    public UpdatePlayerProfileRequestValidator()
    {
        RuleFor(x => x)
            .Must(x =>
                x.DisplayName is not null
                || x.Bio is not null
                || x.AvatarUrl is not null)
            .WithMessage(
                "At least one profile field must be provided.")
            .OverridePropertyName("profile");


        RuleFor(x => x.DisplayName)
            .MaximumLength(
                PlayerProfile.MaxDisplayNameLength)
            .WithMessage(
                $"Display name cannot exceed "
                + $"{PlayerProfile.MaxDisplayNameLength} characters.")
            .When(x => x.DisplayName is not null)
            .OverridePropertyName("displayName");


        RuleFor(x => x.Bio)
            .MaximumLength(
                PlayerProfile.MaxBioLength)
            .WithMessage(
                $"Bio cannot exceed "
                + $"{PlayerProfile.MaxBioLength} characters.")
            .When(x => x.Bio is not null)
            .OverridePropertyName("bio");


        RuleFor(x => x.AvatarUrl)
            .MaximumLength(
                PlayerProfile.MaxAvatarUrlLength)
            .WithMessage(
                $"Avatar URL cannot exceed "
                + $"{PlayerProfile.MaxAvatarUrlLength} characters.")
            .Must(BeValidAvatarUrl)
            .WithMessage(
                "Avatar URL must be an absolute HTTPS URL.")
            .When(x =>
                !string.IsNullOrWhiteSpace(x.AvatarUrl))
            .OverridePropertyName("avatarUrl");
    }


    private static bool BeValidAvatarUrl(string? value)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            return true;
        }


        return Uri.TryCreate(
                value,
                UriKind.Absolute,
                out var uri)
            && uri.Scheme == Uri.UriSchemeHttps;
    }
}
