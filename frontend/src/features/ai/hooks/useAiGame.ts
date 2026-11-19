import { useQuery } from '@tanstack/react-query';

import type { Guid } from '@/types/api';

import { queryKeys } from '@/lib/api/queryKeys';

import { aiApi } from '../api/aiApi';

export function useAiGame(matchId: Guid | undefined) {
    return useQuery({
        queryKey: queryKeys.ai.detail(
            matchId ?? 'missing'
        ),

        queryFn: ({ signal }) => {
            if (!matchId) {
                throw new Error('AI match ID is required.');
            }

            return aiApi.getAiGame(matchId, signal);
        },

        enabled: Boolean(matchId),
        staleTime: 5_000,
        refetchOnWindowFocus: true,
        retry: 1,
    });
}