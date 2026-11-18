import { useQuery } from '@tanstack/react-query';

import type { Guid } from '@/types/api';

import { roomsApi } from '@/lib/api/roomsApi';
import { queryKeys } from '@/lib/api/queryKeys';

export function useRoom(roomId: Guid | undefined) {
    return useQuery({
        queryKey: queryKeys.rooms.detail(
            roomId ?? 'missing'
        ),

        queryFn: ({ signal }) => {
            if (!roomId) {
                throw new Error('Room ID is required.');
            }

            return roomsApi.getRoom(roomId, signal);
        },

        enabled: Boolean(roomId),

        staleTime: 10_000,
        refetchOnWindowFocus: true,

        refetchInterval: 30_000,

        retry: false,
    });
}