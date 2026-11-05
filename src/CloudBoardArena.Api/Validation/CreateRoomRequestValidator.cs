namespace CloudBoardArena.Api.Validation;

public sealed class CreateRoomRequestValidator
    : AbstractValidator<CreateRoomRequest>
{
    public CreateRoomRequestValidator()
    {
        RuleFor(x => x.Name)
            .Cascade(CascadeMode.Stop)
            .NotEmpty()
                .WithMessage("Room name is required.")
            .Must(name =>
                !string.IsNullOrWhiteSpace(name))
                .WithMessage("Room name is required.")
            .Must(name =>
                name is not null
                && name.Trim().Length <= Room.MaxNameLength)
                .WithMessage(
                    $"Room name cannot exceed "
                    + $"{Room.MaxNameLength} characters.")
            .OverridePropertyName("name");


        RuleFor(x => x.Visibility)
            .Must(value => Enum.IsDefined(value))
            .WithMessage("Room visibility is invalid.")
            .OverridePropertyName("visibility");


        RuleFor(x => x.Password)
            .Cascade(CascadeMode.Stop)
            .NotEmpty()
                .WithMessage(
                    "Private rooms require a password.")
            .MinimumLength(8)
                .WithMessage(
                    "Password must contain at least 8 characters.")
            .MaximumLength(128)
                .WithMessage(
                    "Password cannot exceed 128 characters.")
            .When(x =>
                x.Visibility == RoomVisibility.Private)
            .OverridePropertyName("password");


        RuleFor(x => x.Password)
            .Must(password =>
                string.IsNullOrEmpty(password))
            .WithMessage(
                "Public rooms cannot have a password.")
            .When(x =>
                x.Visibility == RoomVisibility.Public)
            .OverridePropertyName("password");
    }
}
