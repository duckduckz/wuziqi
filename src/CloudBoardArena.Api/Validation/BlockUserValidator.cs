namespace CloudBoardArena.Api.Validation;

public sealed class BlockUserValidator
    : AbstractValidator<BlockUserRequest>
{
    public BlockUserValidator()
    {
        RuleFor(x => x.BlockedUserId)
            .NotEmpty()
            .WithMessage(
                "Blocked user ID is required.")
            .OverridePropertyName("blockedUserId");
    }
}
