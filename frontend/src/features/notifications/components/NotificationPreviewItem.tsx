import type { MouseEvent } from 'react';

import { Link } from 'react-router';

import {
    Bell,
    CheckCheck,
    ChevronRight,
    Gamepad2,
    MessageCircle,
    UserRoundCheck,
    UserRoundPlus,
} from 'lucide-react';

import {
    NotificationType,
    type Notification,
} from '@/types/api';

import {
    formatNotificationTime,
    getNotificationCategory,
    getNotificationPreviewDestination,
} from '../utils/notificationUtils';

interface NotificationPreviewIconProps {
    type: NotificationType;
}

function NotificationPreviewIcon({
    type,
}: NotificationPreviewIconProps) {
    const iconProps = {
        size: 22,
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
            return <Gamepad2 {...iconProps} />;

        case NotificationType.GameInviteAccepted:
            return <CheckCheck {...iconProps} />;

        default:
            return <Bell {...iconProps} />;
    }
}

interface NotificationPreviewItemProps {
    notification: Notification;

    isBusy: boolean;

    onOpen: (
        notification: Notification
    ) => void;

    onMarkRead: (
        notification: Notification
    ) => void;
}

export function NotificationPreviewItem({
    notification,
    isBusy,
    onOpen,
    onMarkRead,
}: NotificationPreviewItemProps) {
    const isUnread =
        notification.readAt === null;

    const category =
        getNotificationCategory(
            notification.type
        );

    const destination =
        getNotificationPreviewDestination(
            notification
        );

    function handleLinkClick(
        event: MouseEvent<HTMLAnchorElement>
    ): void {
        // keep browser's native behavior when opening a link in a separate tab.
        if (
            event.defaultPrevented ||
            event.button !== 0 ||
            event.ctrlKey ||
            event.metaKey ||
            event.shiftKey ||
            event.altKey
        ) {
            return;
        }

        onOpen(notification);
    }

    const content = (
        <>
            <span
                className="ink-notification-preview__icon"
                data-category={category}
            >
                <NotificationPreviewIcon
                    type={notification.type}
                />
            </span>

            <span className="ink-notification-preview__content">
                <span className="ink-notification-preview__heading">
                    <span className="ink-notification-preview__title">
                        {notification.title}
                    </span>

                    <span className="ink-notification-preview__metadata">
                        <time
                            dateTime={notification.createdAt}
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

                        {isUnread && (
                            <>
                                <span
                                    className="ink-notification-preview__unread-dot"
                                    aria-hidden="true"
                                />

                                <span className="sr-only">
                                    Unread notification
                                </span>
                            </>
                        )}
                    </span>
                </span>

                <span className="ink-notification-preview__message">
                    {notification.message}
                </span>
            </span>

            {destination && (
                <ChevronRight
                    className="ink-notification-preview__arrow"
                    size={18}
                    strokeWidth={1.6}
                    aria-hidden="true"
                />
            )}
        </>
    );

    return (
        <li className="ink-notification-preview">
            {destination ? (
                <Link
                    to={destination.to}
                    className="ink-notification-preview__row"
                    data-unread={isUnread}
                    title={destination.label}
                    onClick={handleLinkClick}
                >
                    {content}
                </Link>
            ) : (
                <button
                    type="button"
                    className="ink-notification-preview__row"
                    data-unread={isUnread}
                    disabled={
                        !isUnread ||
                        isBusy
                    }
                    title={
                        isUnread
                            ? 'Mark notification as read'
                            : 'Notification already read'
                    }
                    onClick={() => {
                        onMarkRead(notification);
                    }}
                >
                    {content}
                </button>
            )}
        </li>
    );
}
