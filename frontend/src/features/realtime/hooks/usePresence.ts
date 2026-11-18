import { useQuery } from '@tanstack/react-query';
import type { FriendsPresenceSnapshot } from '@/types/realtime';
import { queryKeys } from '@/lib/api/queryKeys';
import { connectPresenceHub } from '@/lib/realtime/connectionManager';


// fetch the authorized friend presence snapshot.later PresenceChanged events update this cache.
export function usePresence(enabled: boolean) {
    return useQuery({
        queryKey: queryKeys.social.friendsPresence,

        queryFn: async (): Promise<FriendsPresenceSnapshot> => {
            const connection = await connectPresenceHub();

            return connection.invoke<FriendsPresenceSnapshot>(
                'GetFriendsPresence'
            );
        },

        enabled,
        staleTime: 60_000,
        retry: false,
    });
}
