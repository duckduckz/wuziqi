import { useQuery } from '@tanstack/react-query';

import { useAuth } from '@/features/auth/hooks/useAuth';
import { playersApi } from '@/lib/api/playerApi';
import { roomsApi } from '@/lib/api/roomsApi';
import { queryKeys } from '@/lib/api/queryKeys';

export function useCurrentRoom() {
    const { user, isAuthenticated } = useAuth();

    const profileQuery = useQuery({
        queryKey: queryKeys.players.profile(
            user?.id ?? 'current'
        ),

        queryFn: ({ signal }) =>
            playersApi.getMe(signal),

        enabled: isAuthenticated && Boolean(user),

        staleTime: 10_000,
        refetchOnWindowFocus: true,
    });

    const roomId = profileQuery.data?.currentRoomId ?? null;
    
    const roomQuery = useQuery({
        queryKey: queryKeys.rooms.detail(
            roomId ?? 'none'
        ),

        queryFn: ({ signal }) => {
            if (!roomId) {
                throw new Error('No current room.');
            }

            return roomsApi.getRoom(roomId, signal);
        },

        enabled: Boolean(roomId),

        staleTime: 10_000,
        retry: false,
    });

    return {
        profile: profileQuery.data,
        room: roomQuery.data,
        roomId,

        profileQuery,
        roomQuery,
    };
}
