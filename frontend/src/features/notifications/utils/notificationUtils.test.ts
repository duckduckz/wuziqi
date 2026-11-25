import {
    describe,
    expect,
    it,
} from 'vitest';

import { NotificationType, type Notification } from '@/types/api';

import { getNotificationCategory, getNotificationDestination } from './notificationUtils';

function createNotification(
    overrides: Partial<Notification> = {}
): Notification {
    return {
        id: 'notification-1',
        type: NotificationType.PrivateMessageReceived,
        title: 'New private message',
        message: 'You received a private message.',
        relatedEntityId: 'conversation-1',
        createdAt: '2026-11-24T10:00:00Z',
        readAt: null,
        ...overrides,
    };
}

describe('notificationUtils', () => {
    it('classifies friend request notifications', () => {
        expect(
            getNotificationCategory(
                NotificationType.FriendRequestReceived
            )
        ).toBe('social');

        expect(
            getNotificationCategory(
                NotificationType.FriendRequestAccepted
            )
        ).toBe('social');
    });

    it('classifies private message notifications', () => {
        expect(
            getNotificationCategory(
                NotificationType.PrivateMessageReceived
            )
        ).toBe('message');
    });

    it('classifies game invitation notifications', () => {
        expect(
            getNotificationCategory(
                NotificationType.GameInviteReceived
            )
        ).toBe('game');

        expect(
            getNotificationCategory(
                NotificationType.GameInviteAccepted
            )
        ).toBe('game');
    });

    it('opens the correct private conversation', () => {
        const notification =
            createNotification();

        expect(
            getNotificationDestination(notification)
        ).toEqual({
            to: '/messages/conversation-1',
            label: 'Open Message',
        });
    });

    it('falls back to the messages page without a conversation ID', () => {
        const notification =
            createNotification({
                relatedEntityId: null,
            });

        expect(
            getNotificationDestination(notification)
        ).toEqual({
            to: '/messages',
            label: 'Open Message',
        });
    });

    it('opens the friend requests tab', () => {
        const notification =
            createNotification({
                type:
                    NotificationType.FriendRequestReceived,
                relatedEntityId: 'request-1',
            });

        expect(
            getNotificationDestination(notification)
        ).toEqual({
            to: '/friends?tab=requests',
            label: 'View Requests',
        });
    });

    it('opens the friends page after acceptance', () => {
        const notification =
            createNotification({
                type:
                    NotificationType.FriendRequestAccepted,
            });

        expect(
            getNotificationDestination(notification)
        ).toEqual({
            to: '/friends',
            label: 'View Friends',
        });
    });

    it('does not treat a game invite ID as a room ID', () => {
        const notification =
            createNotification({
                type:
                    NotificationType.GameInviteReceived,
                relatedEntityId: 'invite-1',
            });

        expect(
            getNotificationDestination(notification)
        ).toBeNull();
    });

    it('opens the current room for an accepted invitation', () => {
        const notification =
            createNotification({
                type:
                    NotificationType.GameInviteAccepted,
                relatedEntityId: 'invite-1',
            });

        expect(
            getNotificationDestination(
                notification,
                'room-1'
            )
        ).toEqual({
            to: '/rooms/room-1',
            label: 'Open Current Room',
        });
    });

    it('returns to the lobby when there is no current room', () => {
        const notification =
            createNotification({
                type:
                    NotificationType.GameInviteAccepted,
            });

        expect(
            getNotificationDestination(
                notification,
                null
            )
        ).toEqual({
            to: '/lobby',
            label: 'Return to Lobby',
        });
    });
});
