import type {
    LeaderboardQuery,
    RankedLeaderboardPlayer,
    PeriodLeaderboardPlayer,
    PeriodLeaderboardQuery,
    PagedResult,
} from '@/types/api';

import { httpClient } from './httpClient';

export const leaderboardApi = {
    async getRankings(
        filters: LeaderboardQuery = {},
        signal?: AbortSignal
    ): Promise<PagedResult<RankedLeaderboardPlayer>> {
        const response = await httpClient.get<
            PagedResult<RankedLeaderboardPlayer>
        >(
            '/leaderboard/rankings',
            {
                params: filters,
                signal,
            }
        );

        return response.data;
    },

    async getMyRank(
        signal?: AbortSignal
    ): Promise<RankedLeaderboardPlayer> {
        const response = await httpClient.get<
            RankedLeaderboardPlayer
        >(
            '/leaderboard/my-rank',
            { signal }
        );

        return response.data;
    },

    async getPeriodRankings(
        filters: PeriodLeaderboardQuery,
        signal?: AbortSignal
    ): Promise<PagedResult<PeriodLeaderboardPlayer>> {
        const response = await httpClient.get<
            PagedResult<PeriodLeaderboardPlayer>
        >(
            '/leaderboard/period',
            {
                params: filters,
                signal,
            }
        );

        return response.data;
    },
};