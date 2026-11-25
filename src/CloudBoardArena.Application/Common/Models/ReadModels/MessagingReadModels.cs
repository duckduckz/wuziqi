namespace CloudBoardArena.Application.Common.Models.ReadModels;

public sealed record LobbyMessageReadModel(
    Guid Id,
    Guid SenderUserId,
    string SenderUsername,
    string SenderDisplayName,
    string Content,
    DateTimeOffset CreatedAt);


public sealed record GameMessageReadModel(
    Guid Id,
    Guid GameId,
    Guid SenderUserId,
    string SenderUsername,
    string SenderDisplayName,
    string Content,
    DateTimeOffset CreatedAt);

public sealed record RoomMessageReadModel(
    Guid Id,
    Guid RoomId,
    Guid SenderUserId,
    string SenderUsername,
    string SenderDisplayName,
    string Content,
    DateTimeOffset CreatedAt);


public sealed record PrivateMessageReadModel(
    Guid Id,
    Guid ConversationId,
    Guid SenderUserId,
    string SenderUsername,
    string SenderDisplayName,
    string Content,
    DateTimeOffset CreatedAt,
    DateTimeOffset? ReadAt);



public sealed record ConversationReadModel(
    Guid ConversationId,
    Guid OtherUserId,
    string OtherUsername,
    string OtherDisplayName,
    string OtherAvatarUrl,
    DateTimeOffset CreatedAt,
    DateTimeOffset? LastMessageAt,
    int UnreadCount)
{
    public string LastMessagePreview { get; init; }
    public Guid? LastMessageSenderUserId { get; init; }
    public bool IsBlocked { get; init; }
}

