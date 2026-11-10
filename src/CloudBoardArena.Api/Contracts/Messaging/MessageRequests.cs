namespace CloudBoardArena.Api.Contracts.Messaging;

public sealed class SendLobbyMessageRequest
{
    public string Content { get; set; } = string.Empty;
}

public sealed class SendGameMessageRequest
{
    public string Content { get; set; } = string.Empty;
}

public sealed class SendPrivateMessageRequest
{
    public string Content { get; set; } = string.Empty;
}

public sealed class SendRoomMessageRequest
{
    public string Content { get; set; } = string.Empty;
}

public sealed class CreateConversationRequest
{
    public Guid OtherUserId { get; set; }
}

public sealed class MessageHistoryQuery
{
    public DateTimeOffset? Before { get; set; }

    public int Take { get; set; } = 50;
}
