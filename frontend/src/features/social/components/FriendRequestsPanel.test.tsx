import {
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import { render, screen } from '@testing-library/react';

import userEvent from '@testing-library/user-event';

import { FriendRequestStatus, type FriendRequest } from '@/types/api';

import { FriendRequestsPanel } from './FriendRequestsPanel';

const mutate = vi.hoisted(() => vi.fn());

vi.mock('../hooks/useFriendRequestActions', () => ({
    useFriendRequestActions: () => ({
        mutate,
        isPending: false,
        isError: false,
        error: null,
        variables: undefined,
    }),
}));

const pendingRequest: FriendRequest = {
    requestId: 'request-001',
    otherUserId: 'user-002',
    username: 'friend002',
    displayName: 'Friend Two',
    avatarUrl: '',
    status: FriendRequestStatus.Pending,
    createdAt: '2026-11-19T12:00:00Z',
    respondedAt: null,
};

beforeEach(() => {
    vi.clearAllMocks();
});

describe('FriendRequestsPanel', () => {
    it('shows actionable pending requests', () => {
        render(
            <FriendRequestsPanel
                requests={[pendingRequest]}
            />
        );

        expect(
            screen.getByText('Friend Two')
        ).toBeInTheDocument();

        expect(
            screen.getByRole('button', {
                name: 'Accept',
            })
        ).toBeInTheDocument();

        expect(
            screen.getByRole('button', {
                name: 'Decline',
            })
        ).toBeInTheDocument();
    });

    it('accepts the correct request ID', async () => {
        const user = userEvent.setup();

        render(
            <FriendRequestsPanel
                requests={[pendingRequest]}
            />
        );

        await user.click(
            screen.getByRole('button', {
                name: 'Accept',
            })
        );

        expect(mutate).toHaveBeenCalledWith({
            requestId: 'request-001',
            action: 'accept',
        });
    });

    it('declines the correct request ID', async () => {
        const user = userEvent.setup();

        render(
            <FriendRequestsPanel
                requests={[pendingRequest]}
            />
        );

        await user.click(
            screen.getByRole('button', {
                name: 'Decline',
            })
        );

        expect(mutate).toHaveBeenCalledWith({
            requestId: 'request-001',
            action: 'decline',
        });
    });

    it('does not offer actions for handled requests', () => {
        render(
            <FriendRequestsPanel
                requests={[
                    {
                        ...pendingRequest,
                        status: FriendRequestStatus.Accepted,
                        respondedAt: '2026-11-19T13:00:00Z',
                    },
                ]}
            />
        );

        expect(
            screen.queryByRole('button', {
                name: 'Accept',
            })
        ).not.toBeInTheDocument();

        expect(
            screen.queryByRole('button', {
                name: 'Decline',
            })
        ).not.toBeInTheDocument();

        expect(
            screen.getByText('No pending friend requests.')
        ).toBeInTheDocument();
    });

    it('shows the default message for an empty request list', () => {
        render(
            <FriendRequestsPanel
                requests={[]}
            />
        );

        expect(
            screen.getByText('No pending friend requests.')
        ).toBeInTheDocument();

        expect(
            screen.queryByRole('button', {
                name: 'Accept',
            })
        ).not.toBeInTheDocument();

        expect(
            screen.queryByRole('button', {
                name: 'Decline',
            })
        ).not.toBeInTheDocument();
    });

    it('does not trigger mutations for handled requests', () => {
        render(
            <FriendRequestsPanel
                requests={[
                    {
                        ...pendingRequest,
                        status: FriendRequestStatus.Accepted,
                        respondedAt: '2026-11-19T13:00:00Z',
                    },
                ]}
            />
        );

        expect(mutate).not.toHaveBeenCalled();

        expect(
            screen.queryByText('Friend Two')
        ).not.toBeInTheDocument();

        expect(
            screen.getByText('No pending friend requests.')
        ).toBeInTheDocument();
    });
});