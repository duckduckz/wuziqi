import { useQuery } from '@tanstack/react-query';

import type { Guid } from '@/types/api';

import { roomsApi } from '@/lib/api/roomsApi';
import { queryKeys } from '@/lib/api/queryKeys';
import { toApiError } from '@/lib/api/apiError';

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

        staleTime: 3_000,

        refetchOnMount: 'always',
        refetchOnWindowFocus: 'always',
        refetchOnReconnect: true,

        refetchInterval: 15_000,

        refetchIntervalInBackground: true,


        retry: (failureCount, error) => {
            const status = toApiError(error).status;

            const isTemporary =
                status === null ||
                status === 429 ||
                (status >= 500 && status <= 599);

            return isTemporary && failureCount < 2;
        },
    });
}
