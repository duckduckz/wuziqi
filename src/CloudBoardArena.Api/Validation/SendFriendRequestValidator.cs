namespace CloudBoardArena.Api.Validation;

public sealed class SendFriendRequestValidator
    : AbstractValidator<SendFriendRequestRequest>
{
    public SendFriendRequestValidator()
    {
        RuleFor(x => x.ReceiverUserId)
            .NotEmpty()
            .WithMessage(
                "Receiver user ID is required.")
            .OverridePropertyName("receiverUserId");
    }
}
