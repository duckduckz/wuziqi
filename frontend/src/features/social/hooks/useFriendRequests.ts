import { useQuery } from '@tanstack/react-query';

import { FriendRequestStatus } from '@/types/api';
import { queryKeys } from '@/lib/api/queryKeys';

import { socialApi } from '../api/socialApi';

export function useReceivedFriendRequests() {
    return useQuery({
        queryKey: queryKeys.social.receivedRequests,

        queryFn: ({ signal }) =>
            socialApi.getReceivedRequests(signal),

        staleTime: 10_000,
        refetchOnWindowFocus: true,
    });
}

export function useSentFriendRequests() {
    return useQuery({
        queryKey: queryKeys.social.sentRequests,

        queryFn: ({ signal }) =>
            socialApi.getSentRequests(signal),

        staleTime: 10_000,
        refetchOnWindowFocus: true,

        refetchInterval: (query) => {
            const requests = query.state.data;

            return requests?.some(
                (request) =>
                    request.status === FriendRequestStatus.Pending
            )
                ? 20_000
                : false;
        },
    });
}

export function useBlockedUsers() {
    return useQuery({
        queryKey: queryKeys.social.blockedUsers,

        queryFn: ({ signal }) =>
            socialApi.getBlockedUsers(signal),

        staleTime: 15_000,
        refetchOnWindowFocus: true,
    });
}
