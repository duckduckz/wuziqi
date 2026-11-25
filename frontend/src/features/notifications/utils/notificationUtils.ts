import {
    NotificationType,
    type Notification,
    type Guid,
} from '@/types/api';

export type NotificationCategory =
    | 'social'
    | 'message'
    | 'game'
    | 'other';

export interface NotificationDestination {
    to: string;
    label: string;
}

export function getNotificationCategory(
    type: NotificationType
): NotificationCategory {
    switch (type) {
        case NotificationType.FriendRequestReceived:
        case NotificationType.FriendRequestAccepted:
            return 'social';

        case NotificationType.PrivateMessageReceived:
            return 'message';

        case NotificationType.GameInviteReceived:
        case NotificationType.GameInviteAccepted:
            return 'game';

        default:
            return 'other';
    }
}

export function getNotificationDestination(
    notification: Notification,
    currentRoomId?: Guid | null
): NotificationDestination | null {
    switch (notification.type) {
        case NotificationType.FriendRequestReceived:
            return {
                to: '/friends?tab=requests',
                label: 'View Requests',
            };

        case NotificationType.FriendRequestAccepted:
            return {
                to: '/friends',
                label: 'View Friends',
            };

        case NotificationType.PrivateMessageReceived:
            return {
                to: notification.relatedEntityId
                    ? `/messages/${notification.relatedEntityId}`
                    : '/messages',

                label: 'Open Message',
            };

        case NotificationType.GameInviteReceived:
            return null;

        case NotificationType.GameInviteAccepted:
            return {
                to: currentRoomId
                    ? `/rooms/${currentRoomId}`
                    : '/lobby',

                label: currentRoomId
                    ? 'Open Current Room'
                    : 'Return to Lobby',
            };

        default:
            return null;
    }
}


export function getNotificationPreviewDestination(
    notification: Notification
): NotificationDestination | null {
    if (
        notification.type ===
        NotificationType.GameInviteReceived
    ) {
        if (!notification.relatedEntityId) {
            return null;
        }

        return {
            to:
                `/invites/${notification.relatedEntityId}`,

            label: 'View Game Invitation',
        };
    }

    return getNotificationDestination(
        notification
    );
}


export function formatNotificationTime(
    value: string
): string {
    const date = new Date(value);

    return date.toLocaleString(
        [],
        {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        }
    );
}

export function getNotificationDateLabel(
    value: string
): string {
    const date = new Date(value);
    const today = new Date();

    const yesterday = new Date(today);

    yesterday.setDate(
        today.getDate() - 1
    );

    if (
        date.toDateString() ===
        today.toDateString()
    ) {
        return 'Today';
    }

    if (
        date.toDateString() ===
        yesterday.toDateString()
    ) {
        return 'Yesterday';
    }

    return date.toLocaleDateString(
        [],
        {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        }
    );
}