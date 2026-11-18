import { afterEach, describe, expect, it, vi } from 'vitest';
import {render, screen } from '@testing-library/react';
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

        expect(
            await screen.findByRole('link', {
                name: 'Messages, 3 unread',
            })
        ).toBeInTheDocument();

        expect(screen.getByText('3')).toBeInTheDocument();
        expect(getUnreadCount).toHaveBeenCalled();
    });
});