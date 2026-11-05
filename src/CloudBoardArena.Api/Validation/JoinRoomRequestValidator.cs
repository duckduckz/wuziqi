namespace CloudBoardArena.Api.Validation;

public sealed class JoinRoomRequestValidator
    : AbstractValidator<JoinRoomRequest>
{
    public JoinRoomRequestValidator()
    {
        RuleFor(x => x.Password)
            .MaximumLength(128)
            .WithMessage(
                "Room password cannot exceed 128 characters.")
            .When(x => x.Password is not null)
            .OverridePropertyName("password");
    }
}
