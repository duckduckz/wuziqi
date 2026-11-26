import { useQuery } from '@tanstack/react-query';

import { playersApi } from '@/lib/api/playerApi';
import { queryKeys } from '@/lib/api/queryKeys';

export function usePlayerProfile(
    userId: string | undefined,
    isOwnProfile: boolean
) {
    return useQuery({
        queryKey: queryKeys.players.profile(
            userId ?? 'missing'
        ),

        queryFn: ({ signal }) => {
            if (!userId) {
                throw new Error('Player is unavailable.');
            }

            return isOwnProfile
                ? playersApi.getMe(signal)
                : playersApi.getById(userId, signal);
        },

        enabled: Boolean(userId),
        staleTime: 10_000,
        refetchOnMount: 'always',
        refetchInterval: 15_000,
    });
}