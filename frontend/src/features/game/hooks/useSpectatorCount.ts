import { skipToken, useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/lib/api/queryKeys';
import type { Guid } from '@/types/api';

export function useSpectatorCount(
    gameId: Guid | undefined,
    roomCount: number | undefined
): number {
    const countQuery = useQuery<number>({
        queryKey: queryKeys.games.spectatorCount(
            gameId ?? 'missing'
        ),

        queryFn: skipToken,
    });

    return countQuery.data ?? roomCount ?? 0;
}