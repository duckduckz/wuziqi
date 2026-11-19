import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';

import { act, renderHook, waitFor } from '@testing-library/react';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { queryKeys } from '@/lib/api/queryKeys';

import { useSpectatorCount } from './useSpectatorCount';

function createTestClient() {
    return new QueryClient({
        defaultOptions: {
            queries: {
                retry: false,
            },
        },
    });
}

describe('useSpectatorCount', () => {
    it('uses the initial room spectator count', () => {
        const client = createTestClient();

        const wrapper = ({
            children,
        }: {
            children: ReactNode;
        }) => (
            <QueryClientProvider client={client}>
                {children}
            </QueryClientProvider>
        );

        const { result } = renderHook(
            () => useSpectatorCount('game-001', 2),
            { wrapper }
        );

        expect(result.current).toBe(2);
    });


    it('uses the latest count received from realtime events', async () => {
        const client = createTestClient();

        const wrapper = ({
            children,
        }: {
            children: ReactNode;
        }) => (
            <QueryClientProvider client={client}>
                {children}
            </QueryClientProvider>
        );

        const { result } = renderHook(
            () => useSpectatorCount('game-001', 2),
            { wrapper }
        );

        // Initially use the spectator count from the room snapshot.
        expect(result.current).toBe(2);

        // Simulate receiving an updated count through SignalR.
        act(() => {
            client.setQueryData(
                queryKeys.games.spectatorCount('game-001'),
                4
            );
        });

        // Wait until TanStack Query notifies the React hook.
        await waitFor(() => {
            expect(result.current).toBe(4);
        });
    });


    it('keeps counts separate for different games', () => {
        const client = createTestClient();

        client.setQueryData(
            queryKeys.games.spectatorCount('game-A'),
            5
        );

        const wrapper = ({
            children,
        }: {
            children: ReactNode;
        }) => (
            <QueryClientProvider client={client}>
                {children}
            </QueryClientProvider>
        );

        const { result } = renderHook(
            () => useSpectatorCount('game-B', 1),
            { wrapper }
        );

        expect(result.current).toBe(1);
    });
});