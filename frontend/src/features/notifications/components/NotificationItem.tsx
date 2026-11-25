
import {
    ArrowRight,
    Bell,
    Check,
    CheckCheck,
    LoaderCircle,
    MessageCircle,
    Swords,
    UserRoundCheck,
    UserRoundPlus,
    X,
} from 'lucide-react';

import {
    FriendRequestStatus,
    GameInviteStatus,
    NotificationType,
    type FriendRequest,
    type GameInvite,
    type Guid,
    type Notification,
} from '@/types/api';

import type { NotificationAction } from '../hooks/useNotificationActions';

import { formatNotificationTime, getNotificationCategory, getNotificationDestination } from '../utils/notificationUtils';

interface NotificationItemProps {
    notification: Notification;

    friendRequest?: FriendRequest;

    gameInvite?: GameInvite;

    requestsAvailable: boolean;

    invitesAvailable: boolean;

    currentRoomId?: Guid | null;

    isBusy: boolean;

    isProcessing: boolean;

    onAction: (
        action: NotificationAction
    ) => void;
}


interface NotificationIconProps {
    type: NotificationType;
}

function NotificationIcon({
    type,
}: NotificationIconProps) {
    const iconProps = {
        size: 23,
        strokeWidth: 1.6,
        'aria-hidden': true,
    } as const;

    switch (type) {
        case NotificationType.FriendRequestReceived:
            return <UserRoundPlus {...iconProps} />;

        case NotificationType.FriendRequestAccepted:
            return <UserRoundCheck {...iconProps} />;

        case NotificationType.PrivateMessageReceived:
            return <MessageCircle {...iconProps} />;

        case NotificationType.GameInviteReceived:
            return <Swords {...iconProps} />;

        case NotificationType.GameInviteAccepted:
            return <CheckCheck {...iconProps} />;

        default:
            return <Bell {...iconProps} />;
    }
}


function getFriendRequestStatusLabel(
    request?: FriendRequest
): string {
    if (!request) {
        return 'This request is no longer pending.';
    }

    switch (request.status) {
        case FriendRequestStatus.Accepted:
            return 'Friend request accepted.';

        case FriendRequestStatus.Declined:
            return 'Friend request declined.';

        case FriendRequestStatus.Cancelled:
            return 'Friend request cancelled.';

        default:
            return 'Friend request unavailable.';
    }
}


export function NotificationItem({
    notification,
    friendRequest,
    gameInvite,
    requestsAvailable,
    invitesAvailable,
    currentRoomId,
    isBusy,
    isProcessing,
    onAction,
}: NotificationItemProps) {
    const category =
        getNotificationCategory(notification.type);

    const destination =
        getNotificationDestination(
            notification,
            currentRoomId
        );

    const isUnread =
        notification.readAt === null;

    const isFriendRequest =
        notification.type ===
        NotificationType.FriendRequestReceived;

    const isGameInvite =
        notification.type ===
        NotificationType.GameInviteReceived;

    const canRespondToFriend =
        isFriendRequest &&
        requestsAvailable &&
        friendRequest?.status ===
            FriendRequestStatus.Pending;

    const canRespondToInvite =
        isGameInvite &&
        invitesAvailable &&
        gameInvite?.status ===
            GameInviteStatus.Pending;


    return (
        <li
            className="ink-notifications__item"
            data-unread={isUnread}
            data-category={category}
            aria-busy={isProcessing}
        >
            {/* Notification type icon */}


            {/* Notification type icon */}

            <div
                className="ink-notifications__item-icon"
                data-category={category}
            >
                <NotificationIcon
                    type={notification.type}
                />
            </div>


            {/* Notification content */}

            <div className="ink-notifications__item-content">
                <div className="ink-notifications__item-heading">
                    <div className="ink-notifications__item-title">
                        <h3>
                            {notification.title}
                        </h3>

                        {isUnread && (
                            <span
                                className="ink-notifications__unread-dot"
                                aria-label="Unread notification"
                            />
                        )}
                    </div>

                    <time
                        className="ink-notifications__item-time"
                        dateTime={
                            notification.createdAt
                        }
                        title={
                            new Date(
                                notification.createdAt
                            ).toLocaleString()
                        }
                    >
                        {formatNotificationTime(
                            notification.createdAt
                        )}
                    </time>
                </div>

                <p className="ink-notifications__item-message">
                    {notification.message}
                </p>

                {/* Friend request actions */}

                {isFriendRequest && (
                    <div className="ink-notifications__request">
                        {!requestsAvailable ? (
                            <p className="ink-notifications__muted">
                                Checking friend request status...
                            </p>
                        ) : canRespondToFriend &&
                            friendRequest ? (
                            <div className="ink-notifications__actions">
                                <button
                                    type="button"
                                    className="
                                        ink-notifications__button
                                        ink-notifications__button--primary
                                    "
                                    disabled={isBusy}
                                    onClick={() => {
                                        onAction({
                                            kind: 'friend',
                                            notification,
                                            requestId:
                                                friendRequest.requestId,
                                            response: 'accept',
                                        });
                                    }}
                                >
                                    <Check
                                        size={16}
                                        aria-hidden="true"
                                    />

                                    Accept
                                </button>

                                <button
                                    type="button"
                                    className="
                                        ink-notifications__button
                                        ink-notifications__button--danger
                                    "
                                    disabled={isBusy}
                                    onClick={() => {
                                        onAction({
                                            kind: 'friend',
                                            notification,
                                            requestId:
                                                friendRequest.requestId,
                                            response: 'decline',
                                        });
                                    }}
                                >
                                    <X
                                        size={16}
                                        aria-hidden="true"
                                    />

                                    Decline
                                </button>
                            </div>
                        ) : (
                            <p className="ink-notifications__resolved">
                                {getFriendRequestStatusLabel(
                                    friendRequest
                                )}
                            </p>
                        )}
                    </div>
                )}

                {/* Game invitation actions */}

                {isGameInvite && (
                    <div className="ink-notifications__request">
                        {!invitesAvailable ? (
                            <p className="ink-notifications__muted">
                                Checking invitation status...
                            </p>
                        ) : canRespondToInvite &&
                            gameInvite ? (
                            <>
                                {gameInvite.expiresAt && (
                                    <p className="ink-notifications__expiry">
                                        Expires at{' '}
                                        {formatNotificationTime(
                                            gameInvite.expiresAt
                                        )}
                                    </p>
                                )}

                                <div className="ink-notifications__actions">
                                    <button
                                        type="button"
                                        className="
                                            ink-notifications__button
                                            ink-notifications__button--primary
                                        "
                                        disabled={isBusy}
                                        onClick={() => {
                                            onAction({
                                                kind: 'invite',
                                                notification,
                                                inviteId:
                                                    gameInvite.id,
                                                response: 'accept',
                                            });
                                        }}
                                    >
                                        <Swords
                                            size={16}
                                            aria-hidden="true"
                                        />

                                        Join Room
                                    </button>

                                    <button
                                        type="button"
                                        className="
                                            ink-notifications__button
                                            ink-notifications__button--danger
                                        "
                                        disabled={isBusy}
                                        onClick={() => {
                                            onAction({
                                                kind: 'invite',
                                                notification,
                                                inviteId:
                                                    gameInvite.id,
                                                response: 'decline',
                                            });
                                        }}
                                    >
                                        <X
                                            size={16}
                                            aria-hidden="true"
                                        />

                                        Decline
                                    </button>
                                </div>
                            </>
                        ) : (
                            <p className="ink-notifications__resolved">
                                This invitation is no longer available.
                            </p>
                        )}
                    </div>
                )}

                {/* Navigation and read actions */}

                <div className="ink-notifications__actions">
                    {destination && !canRespondToFriend && (
                        <button
                            type="button"
                            className="
                                ink-notifications__button
                                ink-notifications__button--outline
                            "
                            disabled={isBusy}
                            onClick={() => {
                                onAction({
                                    kind: 'open',
                                    notification,
                                    destination:
                                        destination.to,
                                });
                            }}
                        >
                            {destination.label}

                            <ArrowRight
                                size={15}
                                aria-hidden="true"
                            />
                        </button>
                    )}

                    {isUnread && (
                        <button
                            type="button"
                            className="ink-notifications__read-action"
                            disabled={isBusy}
                            onClick={() => {
                                onAction({
                                    kind: 'read',
                                    notification,
                                });
                            }}
                        >
                            <Check
                                size={15}
                                aria-hidden="true"
                            />

                            Mark as read
                        </button>
                    )}

                    {isProcessing && (
                        <span
                            role="status"
                            className="ink-notifications__processing"
                        >
                            <LoaderCircle
                                size={15}
                                className="animate-spin"
                                aria-hidden="true"
                            />

                            Processing...
                        </span>
                    )}
                </div>
            </div>
        </li>
    );
}
