import {
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import {
    fireEvent,
    render,
    screen,
} from '@testing-library/react';

import {
    PresenceStatus,
    type Friend,
} from '@/types/api';

import { FriendsList } from './FriendsList';

vi.mock('../hooks/useFriendPresence', () => ({
    useFriendPresence: () => ({
        data: {},
    }),
}));

vi.mock('./FriendCard', () => ({
    FriendCard: ({
        friend,
    }: {
        friend: Friend;
    }) => (
        <li>{friend.displayName}</li>
    ),
}));

const friends: Friend[] = [
    {
        userId: 'user-001',
        username: 'mochi',
        displayName: 'Mochi',
        avatarUrl: '',
        friendsSince: '2026-11-19T12:00:00Z',
        presenceStatus: PresenceStatus.Online,
        lastSeenAt: null,
    },
    {
        userId: 'user-002',
        username: 'kaito',
        displayName: 'Kaito',
        avatarUrl: '',
        friendsSince: '2026-11-19T12:00:00Z',
        presenceStatus: PresenceStatus.Playing,
        lastSeenAt: null,
    },
    {
        userId: 'user-003',
        username: 'neko',
        displayName: 'Neko',
        avatarUrl: '',
        friendsSince: '2026-11-19T12:00:00Z',
        presenceStatus: PresenceStatus.Offline,
        lastSeenAt: '2026-11-19T11:00:00Z',
    },
];

describe('FriendsList', () => {
    it('renders all friends by default', () => {
        render(
            <FriendsList friends={friends} />
        );

        expect(screen.getByText('Mochi')).toBeInTheDocument();
        expect(screen.getByText('Kaito')).toBeInTheDocument();
        expect(screen.getByText('Neko')).toBeInTheDocument();
    });

    it('filters friends by display name', () => {
        render(
            <FriendsList friends={friends} />
        );

        fireEvent.change(
            screen.getByRole('searchbox', {
                name: 'Search friends',
            }),
            {
                target: { value: 'moch' },
            }
        );

        expect(screen.getByText('Mochi')).toBeInTheDocument();

        expect(
            screen.queryByText('Kaito')
        ).not.toBeInTheDocument();
    });

    it('filters friends by game presence', () => {
        render(
            <FriendsList friends={friends} />
        );

        fireEvent.change(
            screen.getByRole('combobox', {
                name: 'Filter friend status',
            }),
            {
                target: { value: 'game' },
            }
        );

        expect(screen.getByText('Kaito')).toBeInTheDocument();

        expect(
            screen.queryByText('Mochi')
        ).not.toBeInTheDocument();

        expect(
            screen.queryByText('Neko')
        ).not.toBeInTheDocument();
    });

    it('filters offline friends', () => {
        render(
            <FriendsList friends={friends} />
        );

        fireEvent.change(
            screen.getByRole('combobox', {
                name: 'Filter friend status',
            }),
            {
                target: { value: 'offline' },
            }
        );

        expect(screen.getByText('Neko')).toBeInTheDocument();
    });
});