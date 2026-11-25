import {
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';
import {
    fireEvent,
    render,
    screen,
    waitFor,
} from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router';

import { NotificationType, type Notification, type PagedResult } from '@/types/api';
import { notificationApi } from '@/lib/api/notificationsApi';
import { socialApi } from '@/features/social/api/socialApi';
import { invitesApi } from '@/features/rooms/api/invitesApi';
import { NotificationsPage } from './NotificationsPage';

vi.mock(
    '@/features/auth/hooks/useAuth',
    () => ({
        useAuth: () => ({
            user: {
                id: 'player-1',
            },
            isRegistered: true,
        }),
    })
);

vi.mock(
    '@/features/auth/store/authStore',
    () => ({
        useAuthStore: {
            getState: () => ({
                status: 'authenticated',
                user: {
                    id: 'player-1',
                },
            }),
        },
    })
);

vi.mock(
    '@/features/lobby/hooks/useCurrentRoom',
    () => ({
        useCurrentRoom: () => ({
            roomId: null,
        }),
    })
);

vi.mock(
    '@/features/realtime/hooks/useConnectionStatus',
    () => ({
        useConnectionStatus: () => 'Connected',
    })
);

vi.mock(
    '@/lib/api/notificationsApi',
    () => ({
        notificationApi: {
            getNotifications: vi.fn(),
            getUnreadCount: vi.fn(),
            markRead: vi.fn(),
            markAllRead: vi.fn(),
        },
    })
);

vi.mock(
    '@/features/social/api/socialApi',
    () => ({
        socialApi: {
            getReceivedRequests: vi.fn(),
            acceptRequest: vi.fn(),
            declineRequest: vi.fn(),
        },
    })
);

vi.mock(
    '@/features/rooms/api/invitesApi',
    () => ({
        invitesApi: {
            getReceivedInvites: vi.fn(),
            acceptInvite: vi.fn(),
            declineInvite: vi.fn(),
        },
    })
);

const notification: Notification = {
    id: 'notification-1',
    type: NotificationType.PrivateMessageReceived,
    title: 'New private message',
    message: 'You received a message from test123.',
    relatedEntityId: 'conversation-1',
    createdAt: '2026-11-24T10:00:00Z',
    readAt: null,
};

function createPage(
    items: Notification[],
    page = 1,
    totalCount = items.length
): PagedResult<Notification> {
    return {
        items,
        page,
        pageSize: 15,
        totalCount,
        totalPages: Math.ceil(
            totalCount / 15
        ),
    };
}

function renderPage() {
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

    const result = render(
        <QueryClientProvider client={queryClient}>
            <MemoryRouter
                initialEntries={['/notifications']}
            >
                <Routes>
                    <Route
                        path="/notifications"
                        element={<NotificationsPage />}
                    />

                    <Route
                        path="/messages/:conversationId"
                        element={
                            <h1>Conversation opened</h1>
                        }
                    />
                </Routes>
            </MemoryRouter>
        </QueryClientProvider>
    );

    return {
        ...result,
        queryClient,
    };
}

beforeEach(() => {
    vi.resetAllMocks();

    vi.mocked(
        notificationApi.getNotifications
    ).mockResolvedValue(
        createPage([notification])
    );

    vi.mocked(
        notificationApi.getUnreadCount
    ).mockResolvedValue({
        unreadCount: 1,
    });

    vi.mocked(
        notificationApi.markRead
    ).mockResolvedValue(undefined);

    vi.mocked(
        notificationApi.markAllRead
    ).mockResolvedValue({
        markedRead: 1,
    });

    vi.mocked(
        socialApi.getReceivedRequests
    ).mockResolvedValue([]);

    vi.mocked(
        invitesApi.getReceivedInvites
    ).mockResolvedValue([]);
});

describe('NotificationsPage', () => {
    it('renders the ink notification center', async () => {
        const { container } = renderPage();

        expect(
            screen.getByRole('heading', {
                name: 'Notifications',
                level: 1,
            })
        ).toBeInTheDocument();

        expect(
            container.querySelector(
                '.ink-notifications'
            )
        ).toHaveAttribute(
            'data-ink-theme',
            'light'
        );

        expect(
            await screen.findByText(
                'New private message'
            )
        ).toBeInTheDocument();
    });

    it('loads unread notifications from the server', async () => {
        renderPage();

        await screen.findByText(
            'New private message'
        );

        fireEvent.click(
            screen.getByRole('button', {
                name: /Unread/i,
            })
        );

        await waitFor(() => {
            expect(
                notificationApi.getNotifications
            ).toHaveBeenCalledWith(
                {
                    page: 1,
                    pageSize: 15,
                    unreadOnly: true,
                },
                expect.anything()
            );
        });
    });

    it('marks an individual notification as read', async () => {
        renderPage();

        fireEvent.click(
            await screen.findByRole('button', {
                name: 'Mark as read',
            })
        );

        await waitFor(() => {
            expect(
                notificationApi.markRead
            ).toHaveBeenCalledWith(
                'notification-1'
            );
        });
    });

    it('marks all notifications as read and refreshes the list', async () => {
        renderPage();

        await screen.findByText(
            'New private message'
        );

        vi.mocked(
            notificationApi.getUnreadCount
        ).mockResolvedValue({
            unreadCount: 0,
        });

        vi.mocked(
            notificationApi.getNotifications
        ).mockResolvedValue(
            createPage([
                {
                    ...notification,
                    readAt: '2026-11-24T11:00:00Z',
                },
            ])
        );

        const button =
            screen.getByRole('button', {
                name: 'Mark all as read',
            });

        await waitFor(() => {
            expect(button).toBeEnabled();
        });

        fireEvent.click(button);

        await waitFor(() => {
            expect(
                notificationApi.markAllRead
            ).toHaveBeenCalledTimes(1);
        });

        await waitFor(() => {
            expect(
                screen.queryByLabelText(
                    'Unread notification'
                )
            ).not.toBeInTheDocument();
        });
    });

    it('opens the related private conversation', async () => {
        renderPage();

        fireEvent.click(
            await screen.findByRole('button', {
                name: 'Open Message',
            })
        );

        expect(
            await screen.findByRole('heading', {
                name: 'Conversation opened',
            })
        ).toBeInTheDocument();

        expect(
            notificationApi.markRead
        ).toHaveBeenCalledWith(
            'notification-1'
        );
    });

    it('shows an empty state without notifications', async () => {
        vi.mocked(
            notificationApi.getNotifications
        ).mockResolvedValue(
            createPage([])
        );

        vi.mocked(
            notificationApi.getUnreadCount
        ).mockResolvedValue({
            unreadCount: 0,
        });

        renderPage();

        expect(
            await screen.findByRole('heading', {
                name: 'No notifications yet',
            })
        ).toBeInTheDocument();
    });

    it('requests the next notification page', async () => {
        vi.mocked(
            notificationApi.getNotifications
        ).mockResolvedValue(
            createPage(
                [notification],
                1,
                30
            )
        );

        renderPage();

        await screen.findByText(
            'New private message'
        );

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Next notification page',
            })
        );

        await waitFor(() => {
            expect(
                notificationApi.getNotifications
            ).toHaveBeenCalledWith(
                {
                    page: 2,
                    pageSize: 15,
                    unreadOnly: false,
                },
                expect.anything()
            );
        });
    });
});