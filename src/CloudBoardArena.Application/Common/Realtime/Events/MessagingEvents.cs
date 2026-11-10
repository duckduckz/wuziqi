namespace CloudBoardArena.Application.Common.Realtime.Events;

public sealed record LobbyMessageReceivedEventDto(
    Guid Id,
    RealtimeUserDto Sender,
    string Content,
    DateTimeOffset CreatedAt);


public sealed record GameMessageReceivedEventDto(
    Guid Id,
    Guid GameId,
    RealtimeUserDto Sender,
    string Content,
    DateTimeOffset CreatedAt);


public sealed record PrivateMessageEventItemDto(
    Guid Id,
    Guid SenderUserId,
    string Content,
    DateTimeOffset CreatedAt);


public sealed record PrivateMessageReceivedEventDto(
    Guid ConversationId,
    PrivateMessageEventItemDto Message);

public sealed record RoomMessageReceivedEventDto(
    Guid Id,
    Guid RoomId,
    RealtimeUserDto Sender,
    string Content,
    DateTimeOffset CreatedAt);
