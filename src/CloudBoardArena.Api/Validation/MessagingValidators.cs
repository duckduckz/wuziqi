namespace CloudBoardArena.Api.Validation;

public sealed class SendLobbyMessageValidator
    : AbstractValidator<SendLobbyMessageRequest>
{
    public SendLobbyMessageValidator()
    {
        RuleFor(x => x.Content)
            .Must(x => !string.IsNullOrWhiteSpace(x))
            .WithMessage("Message cannot be empty.")
            .MaximumLength(LobbyMessage.MaxContentLength)
            .OverridePropertyName("content");
    }
}

public sealed class SendGameMessageValidator
    : AbstractValidator<SendGameMessageRequest>
{
    public SendGameMessageValidator()
    {
        RuleFor(x => x.Content)
            .Must(x => !string.IsNullOrWhiteSpace(x))
            .WithMessage("Message cannot be empty.")
            .MaximumLength(GameMessage.MaxContentLength)
            .OverridePropertyName("content");
    }
}

public sealed class SendPrivateMessageValidator
    : AbstractValidator<SendPrivateMessageRequest>
{
    public SendPrivateMessageValidator()
    {
        RuleFor(x => x.Content)
            .Must(x => !string.IsNullOrWhiteSpace(x))
            .WithMessage("Message cannot be empty.")
            .MaximumLength(PrivateMessage.MaxContentLength)
            .OverridePropertyName("content");
    }
}

public sealed class SendRoomMessageValidator
    : AbstractValidator<SendRoomMessageRequest>
{
    public SendRoomMessageValidator()
    {
        RuleFor(x => x.Content)
            .Must(x => !string.IsNullOrWhiteSpace(x))
            .WithMessage("Message cannot be empty.")
            .MaximumLength(RoomMessage.MaxContentLength)
            .OverridePropertyName("content");
    }
}

public sealed class CreateConversationValidator
    : AbstractValidator<CreateConversationRequest>
{
    public CreateConversationValidator()
    {
        RuleFor(x => x.OtherUserId)
            .NotEmpty()
            .OverridePropertyName("otherUserId");
    }
}

public sealed class MessageHistoryQueryValidator
    : AbstractValidator<MessageHistoryQuery>
{
    public MessageHistoryQueryValidator()
    {
        RuleFor(x => x.Take)
            .InclusiveBetween(1, 100)
            .OverridePropertyName("take");
    }
}
