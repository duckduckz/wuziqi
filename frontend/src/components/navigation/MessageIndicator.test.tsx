import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { messagesApi } from '@/lib/api/messagesApi';
import { MessageIndicator } from './MessageIndicator';

describe('MessageIndicator', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('displays the unread count from the API', async () => {
        const getUnreadCount = vi
            .spyOn(messagesApi, 'getUnreadCount')
            .mockResolvedValue({
                unreadCount: 3,
            });

        const queryClient = new QueryClient({
            defaultOptions: {
                queries: { retry: false },
            },
        });

        render(
            <QueryClientProvider client={queryClient}>
                <MemoryRouter>
                    <MessageIndicator />
                </MemoryRouter>
            </QueryClientProvider>
        );

        await waitFor(
            () => {
                expect(getUnreadCount).toHaveBeenCalledTimes(1);

                expect(
                    screen.getByRole('link', {
                        name: 'Messages, 3 unread',
                    })
                ).toBeInTheDocument();
            },
            {
                timeout: 5_000,
            }
        );

        expect(screen.getByText('3')).toBeInTheDocument();

    },10_000);
});