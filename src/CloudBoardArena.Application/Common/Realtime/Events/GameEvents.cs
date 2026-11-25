namespace CloudBoardArena.Application.Common.Realtime.Events;

public sealed record GameStartedEventDto(
    Guid GameId,
    Guid RoomId,
    RealtimeUserDto BlackPlayer,
    RealtimeUserDto WhitePlayer,
    Guid CurrentTurnUserId,
    DateTimeOffset StartedAt);


public sealed record MovePlacedEventDto(
    Guid GameId,
    Guid MoveId,
    int MoveNumber,
    Guid PlayerUserId,
    int Row,
    int Column,
    DateTimeOffset CreatedAt);


public sealed record TurnChangedEventDto(
    Guid GameId,
    Guid CurrentTurnUserId,
    int NextMoveNumber,
    DateTimeOffset ChangedAt);



public sealed record GameEndedEventDto(
    Guid GameId,
    GameResult Result,
    Guid? WinnerUserId,
    DateTimeOffset FinishedAt,
    RatingChangeDto BlackPlayer,
    RatingChangeDto WhitePlayer);


public sealed record DrawOfferChangedEventDto(
    Guid GameId,
    Guid? OfferedByUserId,
    DateTimeOffset? OfferedAt,
    string Action);