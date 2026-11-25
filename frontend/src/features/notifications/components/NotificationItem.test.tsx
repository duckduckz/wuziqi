import {
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import { fireEvent, render, screen } from '@testing-library/react';

import {
    FriendRequestStatus,
    GameInviteStatus,
    NotificationType,
    type FriendRequest,
    type GameInvite,
    type Notification,
} from '@/types/api';

import { NotificationItem } from './NotificationItem';
import type { ComponentProps } from 'react';

const notification: Notification = {
    id: 'notification-1',
    type: NotificationType.FriendRequestReceived,
    title: 'New friend request',
    message: 'test123 sent you a friend request.',
    relatedEntityId: 'request-1',
    createdAt: '2026-11-24T10:00:00Z',
    readAt: null,
};

const friendRequest: FriendRequest = {
    requestId: 'request-1',
    otherUserId: 'player-1',
    username: 'test123',
    displayName: 'Test Player',
    avatarUrl: '',
    status: FriendRequestStatus.Pending,
    createdAt: '2026-11-24T10:00:00Z',
    respondedAt: null,
};

const gameInvite: GameInvite = {
    id: 'invite-1',
    inviterUserId: 'player-1',
    inviterUsername: 'test123',
    inviterDisplayName: 'Test Player',
    inviterAvatarUrl: '',
    roomId: 'room-1',
    status: GameInviteStatus.Pending,
    createdAt: '2026-11-24T10:00:00Z',
    expiresAt: null,
};

type ItemProps = ComponentProps<typeof NotificationItem>;

function renderItem(
    overrides: Partial<ItemProps> = {}
) {
    const onAction = vi.fn();

    const result = render(
        <ul>
            <NotificationItem
                notification={notification}
                friendRequest={friendRequest}
                requestsAvailable
                invitesAvailable
                isBusy={false}
                isProcessing={false}
                onAction={onAction}
                {...overrides}
            />
        </ul>
    );

    return {
        ...result,
        onAction,
    };
}

describe('NotificationItem', () => {
    it('renders unread notification content', () => {
        renderItem();

        expect(
            screen.getByText(notification.title)
        ).toBeInTheDocument();

        expect(
            screen.getByText(notification.message)
        ).toBeInTheDocument();

        expect(
            screen.getByLabelText(
                'Unread notification'
            )
        ).toBeInTheDocument();
    });

    it('accepts a pending friend request', () => {
        const { onAction } =
            renderItem();

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Accept',
            })
        );

        expect(onAction).toHaveBeenCalledWith({
            kind: 'friend',
            notification,
            requestId: 'request-1',
            response: 'accept',
        });
    });

    it('declines a pending friend request', () => {
        const { onAction } =
            renderItem();

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Decline',
            })
        );

        expect(onAction).toHaveBeenCalledWith({
            kind: 'friend',
            notification,
            requestId: 'request-1',
            response: 'decline',
        });
    });

    it('does not show acceptance actions for resolved requests', () => {
        renderItem({
            friendRequest: {
                ...friendRequest,
                status:
                    FriendRequestStatus.Accepted,
            },
        });

        expect(
            screen.getByText(
                'Friend request accepted.'
            )
        ).toBeInTheDocument();

        expect(
            screen.queryByRole('button', {
                name: 'Accept',
            })
        ).not.toBeInTheDocument();
    });

    it('allows responding to pending requests even if the notification is read', () => {
        renderItem({
            notification: {
                ...notification,
                readAt: '2026-11-24T11:00:00Z',
            },
        });

        expect(
            screen.getByRole('button', {
                name: 'Accept',
            })
        ).toBeInTheDocument();

        expect(
            screen.queryByRole('button', {
                name: 'Mark as read',
            })
        ).not.toBeInTheDocument();
    });

    it('does not allow responding before the request status is available', () => {
        renderItem({
            requestsAvailable: false,
        });

        expect(
            screen.queryByRole('button', {
                name: 'Accept',
            })
        ).not.toBeInTheDocument();
    });

    it('accepts a valid game invitation', () => {
        const inviteNotification: Notification = {
            ...notification,
            type:
                NotificationType.GameInviteReceived,
            relatedEntityId: 'invite-1',
        };

        const { onAction } = renderItem({
            notification: inviteNotification,
            gameInvite,
        });

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Join Room',
            })
        );

        expect(onAction).toHaveBeenCalledWith({
            kind: 'invite',
            notification: inviteNotification,
            inviteId: 'invite-1',
            response: 'accept',
        });
    });

    it('does not show Join Room for unavailable invitations', () => {
        renderItem({
            notification: {
                ...notification,
                type:
                    NotificationType.GameInviteReceived,
                relatedEntityId: 'invite-1',
            },
            gameInvite: undefined,
        });

        expect(
            screen.getByText(
                'This invitation is no longer available.'
            )
        ).toBeInTheDocument();

        expect(
            screen.queryByRole('button', {
                name: 'Join Room',
            })
        ).not.toBeInTheDocument();
    });

    it('opens a private message conversation', () => {
        const messageNotification: Notification = {
            ...notification,
            type:
                NotificationType.PrivateMessageReceived,
            relatedEntityId: 'conversation-1',
        };

        const { onAction } = renderItem({
            notification: messageNotification,
        });

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Open Message',
            })
        );

        expect(onAction).toHaveBeenCalledWith({
            kind: 'open',
            notification: messageNotification,
            destination:
                '/messages/conversation-1',
        });
    });

    it('disables actions while another notification is being processed', () => {
        renderItem({
            isBusy: true,
        });

        expect(
            screen.getByRole('button', {
                name: 'Accept',
            })
        ).toBeDisabled();

        expect(
            screen.getByRole('button', {
                name: 'Mark as read',
            })
        ).toBeDisabled();
    });
});