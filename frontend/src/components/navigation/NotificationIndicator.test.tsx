import {
    beforeEach,
    afterEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import {
    render,
    screen,
    waitFor,
} from '@testing-library/react';

import { MemoryRouter } from 'react-router';

import {
    QueryClient,
    QueryClientProvider,
} from '@tanstack/react-query';

import { notificationApi } from '@/lib/api/notificationsApi';

import {
    NotificationIndicator,
} from './NotificationIndicator';

// Mock authentication state.

const auth = vi.hoisted(() => ({
    isRegistered: true,
}));

vi.mock(
    '@/features/auth/hooks/useAuth',
    () => ({
        useAuth: () => ({
            isRegistered: auth.isRegistered,

            isAuthenticated: true,

            isGuest: !auth.isRegistered,

            user: {
                id: auth.isRegistered
                    ? 'player-1'
                    : 'guest-1',

                userName: auth.isRegistered
                    ? 'testPlayer'
                    : 'Guest-test123',

                roles: auth.isRegistered
                    ? ['Player']
                    : ['Guest'],
            },
        }),
    })
);

function renderIndicator() {
    const queryClient = new QueryClient({
        defaultOptions: {
            queries: {
                retry: false,
                gcTime: 0,
                refetchOnWindowFocus: false,
            },

            mutations: {
                retry: false,
            },
        },
    });

    return render(
        <QueryClientProvider client={queryClient}>
            <MemoryRouter initialEntries={['/lobby']}>
                <NotificationIndicator />
            </MemoryRouter>
        </QueryClientProvider>
    );
}

describe('NotificationIndicator', () => {
    beforeEach(() => {
        auth.isRegistered = true;
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('displays the unread notification count', async () => {
        const getUnreadCount = vi
            .spyOn(
                notificationApi,
                'getUnreadCount'
            )
            .mockResolvedValue({
                unreadCount: 5,
            });

        renderIndicator();

        const trigger =
            await screen.findByRole('button', {
                name: 'Notifications, 5 unread',
            });

        expect(trigger).toBeInTheDocument();

        expect(trigger).toHaveAttribute(
            'aria-expanded',
            'false'
        );

        expect(
            screen.getByText('5', {
                exact: true,
            })
        ).toBeInTheDocument();

        expect(
            getUnreadCount
        ).toHaveBeenCalled();
    });

    it('does not display an unread badge when the count is zero', async () => {
        const getUnreadCount = vi
            .spyOn(
                notificationApi,
                'getUnreadCount'
            )
            .mockResolvedValue({
                unreadCount: 0,
            });

        renderIndicator();

        await waitFor(() => {
            expect(
                getUnreadCount
            ).toHaveBeenCalled();
        });

        const trigger =
            await screen.findByRole('button', {
                name: 'Notifications',
            });

        expect(trigger).toBeInTheDocument();

        expect(
            screen.queryByText('0', {
                exact: true,
            })
        ).not.toBeInTheDocument();
    });

    it('does not load notification history while the dropdown is closed', async () => {
        vi.spyOn(
            notificationApi,
            'getUnreadCount'
        ).mockResolvedValue({
            unreadCount: 5,
        });

        const getNotifications = vi.spyOn(
            notificationApi,
            'getNotifications'
        );

        renderIndicator();

        expect(
            await screen.findByRole('button', {
                name: 'Notifications, 5 unread',
            })
        ).toBeInTheDocument();

        expect(
            getNotifications
        ).not.toHaveBeenCalled();
    });

    it('does not display notifications for guest users', () => {
        auth.isRegistered = false;

        const getUnreadCount = vi
            .spyOn(
                notificationApi,
                'getUnreadCount'
            )
            .mockResolvedValue({
                unreadCount: 0,
            });

        renderIndicator();

        expect(
            screen.queryByRole('button', {
                name: /Notifications/i,
            })
        ).not.toBeInTheDocument();

        expect(
            getUnreadCount
        ).not.toHaveBeenCalled();
    });
});