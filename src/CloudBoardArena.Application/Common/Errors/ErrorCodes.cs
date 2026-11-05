namespace CloudBoardArena.Application.Common.Errors;

public static class ErrorCodes
{
    // authentication
    public const string InvalidCredentials =
        "INVALID_CREDENTIALS";

    public const string AccountLocked =
        "ACCOUNT_LOCKED";

    public const string Unauthorized =
        "UNAUTHORIZED";

    public const string Forbidden =
        "FORBIDDEN";

    public const string UsernameTaken =
        "USERNAME_TAKEN";

    public const string EmailTaken =
        "EMAIL_TAKEN";

    public const string InvalidUsername =
        "INVALID_USERNAME";

    public const string InvalidEmail =
        "INVALID_EMAIL";

    public const string WeakPassword =
        "WEAK_PASSWORD";

    public const string RegistrationFailed =
        "REGISTRATION_FAILED";

    public const string RefreshTokenInvalid =
        "REFRESH_TOKEN_INVALID";

    public const string RefreshTokenExpired =
        "REFRESH_TOKEN_EXPIRED";

    public const string RefreshTokenRevoked =
        "REFRESH_TOKEN_REVOKED";


    // users
    public const string UserNotFound =
        "USER_NOT_FOUND";


    // social
    public const string CannotFriendSelf =
        "CANNOT_FRIEND_SELF";

    public const string UserBlocked =
        "USER_BLOCKED";

    public const string AlreadyFriends =
        "ALREADY_FRIENDS";

    public const string FriendRequestAlreadyExists =
        "FRIEND_REQUEST_ALREADY_EXISTS";

    public const string FriendRequestNotFound =
        "FRIEND_REQUEST_NOT_FOUND";

    public const string FriendRequestAlreadyHandled =
        "FRIEND_REQUEST_ALREADY_HANDLED";

    public const string NotFriends =
        "NOT_FRIENDS";


    // rooms
    public const string RoomNotFound =
        "ROOM_NOT_FOUND";

    public const string RoomFull =
        "ROOM_FULL";

    public const string RoomNotJoinable =
        "ROOM_NOT_JOINABLE";

    public const string AlreadyInRoom =
        "ALREADY_IN_ROOM";

    public const string NotInRoom =
        "NOT_IN_ROOM";

    public const string NotRoomHost =
        "NOT_ROOM_HOST";

    public const string InvalidRoomPassword =
        "INVALID_ROOM_PASSWORD";

    public const string InvalidRoomName =
    "INVALID_ROOM_NAME";

    public const string InvalidRoomVisibility =
        "INVALID_ROOM_VISIBILITY";

    public const string RoomPasswordRequired =
        "ROOM_PASSWORD_REQUIRED";

    public const string RoomPasswordNotAllowed =
        "ROOM_PASSWORD_NOT_ALLOWED";


    // games
    public const string GameNotFound =
        "GAME_NOT_FOUND";

    public const string GameAlreadyFinished =
        "GAME_ALREADY_FINISHED";

    public const string NotGamePlayer =
        "NOT_GAME_PLAYER";

    public const string NotYourTurn =
        "NOT_YOUR_TURN";

    public const string InvalidBoardPosition =
        "INVALID_BOARD_POSITION";

    public const string CellOccupied =
        "CELL_OCCUPIED";

    public const string MoveConflict =
        "MOVE_CONFLICT";

    public const string GameRoomNotPlaying =
        "GAME_ROOM_NOT_PLAYING";


    // messaging
    public const string ConversationNotFound =
        "CONVERSATION_NOT_FOUND";

    public const string NotConversationMember =
        "NOT_CONVERSATION_MEMBER";

    // notification
    public const string NotificationNotFound =
        "NOTIFICATION_NOT_FOUND";


    // game invites
    public const string GameInviteNotFound =
        "GAME_INVITE_NOT_FOUND";

    public const string GameInviteAlreadyHandled =
        "GAME_INVITE_ALREADY_HANDLED";

    public const string GameInviteExpired =
        "GAME_INVITE_EXPIRED";

    public const string CannotInviteSelf =
        "CANNOT_INVITE_SELF";

    public const string GameInviteAlreadyExists =
        "GAME_INVITE_ALREADY_EXISTS";

    public const string GameInviteNotFriend =
        "GAME_INVITE_NOT_FRIEND";

    public const string GameInviteRoomUnavailable =
        "GAME_INVITE_ROOM_UNAVAILABLE";


    // spectators
    public const string NotAllowedToSpectate =
        "NOT_ALLOWED_TO_SPECTATE";


    // reports
    public const string ReportNotFound =
        "REPORT_NOT_FOUND";

    public const string ReportTargetNotFound =
        "REPORT_TARGET_NOT_FOUND";

    public const string ReportInvalidState =
        "REPORT_INVALID_STATE";

    public const string CannotReportSelf =
        "CANNOT_REPORT_SELF";

    // shared API / persistence
    public const string ValidationFailed =
        "VALIDATION_FAILED";

    public const string InvalidPagination =
        "INVALID_PAGINATION";

    public const string ConcurrencyConflict =
        "CONCURRENCY_CONFLICT";

    public const string ResourceConflict =
        "RESOURCE_CONFLICT";

    public const string EndpointNotFound =
        "ENDPOINT_NOT_FOUND";

    public const string InternalServerError =
        "INTERNAL_SERVER_ERROR";

    public const string CannotBlockSelf =
        "CANNOT_BLOCK_SELF";

    public const string AlreadyBlocked =
        "ALREADY_BLOCKED";
}
