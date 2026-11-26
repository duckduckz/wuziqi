import { useQuery } from '@tanstack/react-query';

import type { GameHistoryQuery } from '@/types/api';

import { playersApi } from '@/lib/api/playerApi';
import { queryKeys } from '@/lib/api/queryKeys';

export function usePlayerMatchHistory(
    userId: string,
    filters: GameHistoryQuery,
    enabled = true
) {
    return useQuery({
        queryKey: queryKeys.players.history(
            userId,
            filters
        ),

        queryFn: ({ signal }) =>
            playersApi.getGameHistory(
                userId,
                filters,
                signal
            ),

        enabled: enabled && Boolean(userId),
        staleTime: 15_000,
        refetchOnMount: 'always',
    });
}