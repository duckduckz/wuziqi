import { useQuery } from '@tanstack/react-query';
import type { OnlinePlayersQuery } from '@/types/api';

import { queryKeys } from '@/lib/api/queryKeys';
import { lobbyApi } from '../api/lobbyApi';

export function useOnlinePlayers(
    filters: OnlinePlayersQuery,
    enabled = true
) {
    return useQuery({
        queryKey: queryKeys.players.online(filters),

        queryFn: ({ signal }) =>
            lobbyApi.getOnlinePlayers(filters, signal),

        enabled,

        staleTime: 10_000,
        refetchInterval: enabled ? 20_000 : false,
        refetchOnWindowFocus: true,
    });
}
