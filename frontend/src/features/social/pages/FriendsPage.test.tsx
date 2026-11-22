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

import { MemoryRouter } from 'react-router';

import { FriendsPage } from './FriendsPage';

vi.mock('../hooks/useFriends', () => ({
    useFriends: () => ({
        data: [],
        isPending: false,
        isError: false,
    }),
}));

vi.mock('../hooks/useFriendRequests', () => ({
    useReceivedFriendRequests: () => ({
        data: [],
        isPending: false,
        isError: false,
    }),

    useSentFriendRequests: () => ({
        data: [],
        isPending: false,
        isError: false,
    }),

    useBlockedUsers: () => ({
        data: [],
        isPending: false,
        isError: false,
    }),
}));

vi.mock('../components/FriendsList', () => ({
    FriendsList: () => (
        <div>Friends list content</div>
    ),
}));

vi.mock('../components/FriendRequestsPanel', () => ({
    FriendRequestsPanel: () => (
        <div>Received requests content</div>
    ),
}));

vi.mock('../components/SentRequestsPanel', () => ({
    SentRequestsPanel: () => (
        <div>Sent requests content</div>
    ),
}));

vi.mock('../components/BlockedUsersPanel', () => ({
    BlockedUsersPanel: () => (
        <div>Blocked users content</div>
    ),
}));

vi.mock('../components/AddFriendModal', () => ({
    AddFriendModal: ({
        open,
    }: {
        open: boolean;
    }) => (
        open
            ? <div>Add Friend modal open</div>
            : null
    ),
}));

function renderFriendsPage() {
    return render(
        <MemoryRouter>
            <FriendsPage />
        </MemoryRouter>
    );
}

describe('FriendsPage ink redesign', () => {
    it('renders the Friends page with ink styling', () => {
        const { container } =
            renderFriendsPage();

        expect(
            screen.getByRole('heading', {
                level: 1,
                name: 'Friends',
            })
        ).toBeInTheDocument();

        expect(
            container.querySelector('.ink-social')
        ).toHaveAttribute(
            'data-ink-theme',
            'light'
        );

        expect(
            container.querySelectorAll(
                '.ink-social__sheet'
            )
        ).toHaveLength(2);
    });

    it('shows the friends list initially', () => {
        renderFriendsPage();

        expect(
            screen.getByText(
                'Friends list content'
            )
        ).toBeInTheDocument();

        expect(
            screen.getByRole('tab', {
                name: 'All Friends (0)',
            })
        ).toHaveAttribute(
            'aria-selected',
            'true'
        );
    });

    it('opens the requests tab from View All', () => {
        renderFriendsPage();

        fireEvent.click(
            screen.getByRole('button', {
                name: 'View All',
            })
        );

        expect(
            screen.getByRole('tab', {
                name: 'Requests (0)',
            })
        ).toHaveAttribute(
            'aria-selected',
            'true'
        );

        expect(
            screen.getByText(
                'Sent requests content'
            )
        ).toBeInTheDocument();
    });

    it('opens the blocked tab from Manage', () => {
        renderFriendsPage();

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Manage',
            })
        );

        expect(
            screen.getByRole('tab', {
                name: 'Blocked (0)',
            })
        ).toHaveAttribute(
            'aria-selected',
            'true'
        );
    });

    it('opens the existing Add Friend modal', () => {
        renderFriendsPage();

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Add Friend',
            })
        );

        expect(
            screen.getByText(
                'Add Friend modal open'
            )
        ).toBeInTheDocument();
    });
});
