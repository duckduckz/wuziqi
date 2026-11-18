import {
    afterEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import {render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { notificationApi } from '@/lib/api/notificationsApi';
import { NotificationIndicator } from './NotificationIndicator';

describe('NotificationIndicator', () => {
    afterEach(() => {
        vi.restoreAllMocks();
  });

    it('displays the unread notification count', async () => {
        const getUnreadCount = vi
            .spyOn(notificationApi, 'getUnreadCount')
            .mockResolvedValue({
                unreadCount: 5,
        });

        const queryClient = new QueryClient({
            defaultOptions: {
                queries: { retry: false },
            },
        });

        render(
            <QueryClientProvider client={queryClient}>
                <MemoryRouter>
                    <NotificationIndicator />
                </MemoryRouter>
            </QueryClientProvider>
        );

        expect(
            await screen.findByRole('link', {
                name: 'Notifications, 5 unread',
            })
        ).toBeInTheDocument();

        expect(screen.getByText('5')).toBeInTheDocument();
        expect(getUnreadCount).toHaveBeenCalled();
    });
});
