import {
    useMutation,
    useQueryClient,
} from '@tanstack/react-query';

import { useNavigate } from 'react-router';

import type { Guid } from '@/types/api';

import { useAuth } from '@/features/auth/hooks/useAuth';

import { roomsApi } from '@/lib/api/roomsApi';
import { queryKeys } from '@/lib/api/queryKeys';

export function useLeaveRoom(roomId: Guid) {
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const { user } = useAuth();

    return useMutation({
        mutationFn: () => roomsApi.leaveRoom(roomId),

        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: queryKeys.rooms.all,
                }),

                user
                    ? queryClient.invalidateQueries({
                        queryKey: queryKeys.players.profile(user.id),
                    })
                    : Promise.resolve(),
            ]);

            navigate('/lobby', {
                replace: true,
            });
        },
    });
}
