import { useQuery } from '@tanstack/react-query';

import { useAuth } from '@/features/auth/hooks/useAuth';

import { playersApi } from '@/lib/api/playerApi';
import { roomsApi } from '@/lib/api/roomsApi';
import { queryKeys } from '@/lib/api/queryKeys';

export function useCurrentRoom() {
    const {
        user,
        isRegistered,
        isGuest,
    } = useAuth();

    const registeredProfileQuery = useQuery({
        queryKey: queryKeys.players.profile(
            user?.id ?? 'current'
        ),

        queryFn: ({ signal }) =>
            playersApi.getMe(signal),

        enabled: isRegistered && Boolean(user),

        staleTime: 10_000,
        refetchOnWindowFocus: true,
    });


    const guestRoomQuery = useQuery({
        queryKey: ['guest', 'current-room', user?.id],

        queryFn: ({ signal }) =>
            roomsApi.getGuestCurrentRoom(signal),

        enabled: isGuest && Boolean(user),

        staleTime: 5_000,
        refetchOnWindowFocus: true,
        refetchInterval: 15_000,
    });

    const guestProfile = guestRoomQuery.data
        ? {
            currentRoomId: guestRoomQuery.data.roomId,
            isInRoom:
                guestRoomQuery.data.roomId !== null,
            isPlaying:
                guestRoomQuery.data.isPlaying,
        }
        : undefined;

    const profile = isGuest
        ? guestProfile
        : registeredProfileQuery.data;

    const roomId =
        profile?.currentRoomId ?? null;

    const roomQuery = useQuery({
        queryKey: queryKeys.rooms.detail(
            roomId ?? 'none'
        ),

        queryFn: ({ signal }) => {
            if (!roomId) {
                throw new Error('No current room.');
            }

            return roomsApi.getRoom(
                roomId,
                signal
            );
        },

        enabled: Boolean(roomId),

        staleTime: 10_000,
        retry: false,
    });

    return {
        profile,
        room: roomQuery.data,
        roomId,

        profileQuery: isGuest
            ? guestRoomQuery
            : registeredProfileQuery,

        roomQuery,
    };
}
