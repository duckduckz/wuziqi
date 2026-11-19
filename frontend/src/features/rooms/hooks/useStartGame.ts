import {
    useMutation,
    useQueryClient,
} from '@tanstack/react-query';

import { useNavigate } from 'react-router';

import type { Guid } from '@/types/api';

import { roomsApi } from '@/lib/api/roomsApi';
import { queryKeys } from '@/lib/api/queryKeys';

export function useStartGame(roomId: Guid) {
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: () => roomsApi.startRoom(roomId),

        onSuccess: async (room) => {
            queryClient.setQueryData(
                queryKeys.rooms.detail(roomId),
                room
            );

            await queryClient.invalidateQueries({
                queryKey: queryKeys.rooms.all,
            });

            if (room.gameId) {
                navigate(`/games/${room.gameId}`, {
                    replace: true,
                });
            }
        },
    });
}