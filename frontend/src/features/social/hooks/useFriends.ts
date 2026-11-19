import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/lib/api/queryKeys';

import { socialApi } from '../api/socialApi';

export function useFriends() {
    return useQuery({
        queryKey: queryKeys.social.friends,

        queryFn: ({ signal }) =>
            socialApi.getFriends(signal),

        staleTime: 15_000,
        refetchOnWindowFocus: true,
    });
}