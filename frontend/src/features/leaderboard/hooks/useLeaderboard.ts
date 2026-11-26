import { useQuery } from '@tanstack/react-query';

import type {
    Guid,
    LeaderboardQuery,
    LeaderboardPeriod,
} from '@/types/api';

import { leaderboardApi } from '@/lib/api/leaderboardApi';
import { queryKeys } from '@/lib/api/queryKeys';

export function useLeaderboard(
    filters: LeaderboardQuery,
    viewerId?: Guid
) {
    return useQuery({
        queryKey: queryKeys.leaderboard.list(
            filters,
            viewerId
        ),

        queryFn: ({ signal }) =>
            leaderboardApi.getRankings(
                filters,
                signal
            ),

        enabled:
            !filters.friendsOnly ||
            Boolean(viewerId),

        staleTime: 15_000,
        refetchOnWindowFocus: true,
        refetchInterval: filters.date
            ? false
            : 30_000,
    });
}

export function useMyRank(
    userId: Guid | undefined
) {
    return useQuery({
        queryKey: queryKeys.leaderboard.myRank(
            userId ?? 'anonymous'
        ),

        queryFn: ({ signal }) =>
            leaderboardApi.getMyRank(signal),

        enabled: Boolean(userId),
        staleTime: 15_000,
        refetchInterval: 30_000,
    });
}

export function useTopPlayers(
    period: LeaderboardPeriod,
    page = 1,
    pageSize = 5
) {
    const filters = {
        period,
        page,
        pageSize,
    };

    return useQuery({
        queryKey: queryKeys.leaderboard.period(
            filters
        ),

        queryFn: ({ signal }) =>
            leaderboardApi.getPeriodRankings(
                filters,
                signal
            ),

        staleTime: 30_000,
        refetchInterval: 60_000,
    });
}