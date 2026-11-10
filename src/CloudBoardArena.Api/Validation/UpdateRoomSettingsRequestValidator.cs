namespace CloudBoardArena.Api.Validation;

public sealed class UpdateRoomSettingsRequestValidator
    : AbstractValidator<UpdateRoomSettingsRequest>
{
    public UpdateRoomSettingsRequestValidator()
    {
        RuleFor(x => x.Name)
            .Must(name =>
                !string.IsNullOrWhiteSpace(name)
                && name.Trim().Length <= Room.MaxNameLength)
            .WithMessage(
                "Room name must contain 1 to 100 characters.");

        RuleFor(x => x.Visibility)
            .Must(value => Enum.IsDefined(value));

        RuleFor(x => x.Password)
            .NotEmpty()
            .MinimumLength(8)
            .MaximumLength(128)
            .When(x =>
                x.Visibility == RoomVisibility.Private);

        RuleFor(x => x.Password)
            .Must(string.IsNullOrEmpty)
            .WithMessage(
                "Public rooms cannot have a password.")
            .When(x =>
                x.Visibility == RoomVisibility.Public);
    }
}