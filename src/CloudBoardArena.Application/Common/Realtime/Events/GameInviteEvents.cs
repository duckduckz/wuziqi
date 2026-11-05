namespace CloudBoardArena.Application.Common.Realtime.Events;

public sealed record GameInviteReceivedEventDto(
    Guid GameInviteId,
    RealtimeUserDto Inviter,
    Guid RoomId,
    DateTimeOffset CreatedAt,
    DateTimeOffset ExpiresAt
);

public sealed record GameInviteAcceptedEventDto(
    Guid GameInviteId,
    Guid RoomId,
    RealtimeUserDto Invitee,
    DateTimeOffset AcceptedAt
);
