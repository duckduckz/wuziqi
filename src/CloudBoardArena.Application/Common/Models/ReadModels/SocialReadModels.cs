using System.Security.Cryptography.X509Certificates;

namespace CloudBoardArena.Application.Common.Models.ReadModels;

public sealed record FriendReadModel(
    Guid UserId,
    string Username,
    string DisplayName,
    string AvatarUrl,
    DateTimeOffset FriendsSince
)
{
    public PresenceStatus PresenceStatus { get; init; } = PresenceStatus.Offline;

    public DateTimeOffset? LastSeenAt { get; init; }
}

public sealed record FriendRequestReadModel(
    Guid RequestId,
    Guid OtherUserId,
    string Username,
    string DisplayName,
    string AvatarUrl,
    FriendRequestStatus Status,
    DateTimeOffset CreatedAt,
    DateTimeOffset? RespondedAt
);

public sealed record FriendRequestParticipantsReadModel(
    Guid SenderUserId,
    Guid ReceiverUserId);


public sealed record BlockedUserReadModel(
    Guid UserId,
    string Username,
    string DisplayName,
    string AvatarUrl,
    DateTimeOffset BlockedAt);
