import { skipToken, useQuery } from '@tanstack/react-query';

import type { FriendsPresenceSnapshot } from '@/types/realtime';

import { queryKeys } from '@/lib/api/queryKeys';

export function useFriendPresence() {
    return useQuery<FriendsPresenceSnapshot>({
        queryKey: queryKeys.social.friendsPresence,
        queryFn: skipToken,
    });
}