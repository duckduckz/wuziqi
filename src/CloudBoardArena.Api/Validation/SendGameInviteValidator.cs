namespace CloudBoardArena.Api.Validation;

public sealed class SendGameInviteValidator
    : AbstractValidator<SendGameInviteRequest>
{
    public SendGameInviteValidator()
    {
        RuleFor(x => x.RoomId)
            .NotEmpty()
            .OverridePropertyName("roomId");

        RuleFor(x => x.InviteeUserId)
            .NotEmpty()
            .OverridePropertyName("inviteeUserId");
    }
}
