import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { RoomListQuery } from '@/types/api';
import { queryKeys } from '@/lib/api/queryKeys';
import { lobbyApi } from '../api/lobbyApi';

export function useLobbyRooms(filters: RoomListQuery) {
    return useQuery({
        queryKey: queryKeys.rooms.list(filters),

        queryFn: ({ signal }) => lobbyApi.getRooms(filters, signal),

        placeholderData: keepPreviousData,

        staleTime: 10_000,
        refetchInterval: 60_000,
        refetchOnWindowFocus: true,
    });
}
