import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';

import { ArrowRight, CalendarDays, Network } from 'lucide-react';

import { GameResult, type GameHistoryItem } from '@/types/api';

import { useAuth } from '@/features/auth/hooks/useAuth';

import { playersApi } from '@/lib/api/playerApi';
import { queryKeys } from '@/lib/api/queryKeys';
import { toApiError } from '@/lib/api/apiError';

const PAGE_SIZE = 4;

function getMatchResult(
    match: GameHistoryItem,
    userId: string
): string {
    if (!match.finishedAt) {
        return 'In Progress';
    }

    if (match.result === GameResult.Draw) {
        return 'Draw';
    }

    if (match.winnerUserId === userId) {
        return 'Victory';
    }

    return 'Defeat';
}

const resultStyles: Record<string, string> = {
    Victory: 'bg-[#dfebd8] text-[#426c48]',
    Defeat: 'bg-[#f5dad4] text-[#a23d2f]',
    Draw: 'bg-[#eee4cf] text-[#78613f]',
    'In Progress': 'bg-[#dce9f0] text-[#355f78]',
};

export function RecentOnlineMatches() {
    const { user } = useAuth();
    const userId = user?.id;

    const pageQuery = {
        page: 1,
        pageSize: PAGE_SIZE,
    };

    const matchesQuery = useQuery({
        queryKey: queryKeys.players.history(
            userId ?? 'missing',
            pageQuery
        ),

        queryFn: ({ signal }) => {
            if (!userId) {
                throw new Error('User is not available.');
            }

            return playersApi.getGameHistory(
                userId,
                pageQuery,
                signal
            );
        },

        enabled: Boolean(userId),

        staleTime: 15_000,
    });

    return (
        <section className="space-y-4">
            <div
                className="
                    border-t border-[#d9c9b9]
                    pt-5
                "
            >
                <h2
                    className="
                        w-fit rounded-sm
                        bg-[#202c2b] px-5 py-2
                        font-serif text-lg
                        font-bold text-white
                    "
                >
                    Recent Online Matches
                </h2>
            </div>

            {matchesQuery.isPending && (
                <p
                    role="status"
                    className="text-sm text-[#70675e]"
                >
                    Loading online match history...
                </p>
            )}

            {matchesQuery.isError && (
                <div className="text-sm text-red-800">
                    <p role="alert">
                        {toApiError(matchesQuery.error).message}
                    </p>

                    <button
                        type="button"
                        className="mt-2 underline"
                        onClick={() => {
                            void matchesQuery.refetch();
                        }}
                    >
                        Retry
                    </button>
                </div>
            )}

            {matchesQuery.isSuccess &&
                matchesQuery.data.items.length === 0 && (
                    <p className="text-sm text-[#70675e]">
                        No online matches yet.
                        Your first match will appear here.
                    </p>
                )}

            {matchesQuery.isSuccess && userId && (
                <div className="space-y-2">
                    {matchesQuery.data.items.map((match) => {
                        const result = getMatchResult(
                            match,
                            userId
                        );

                        return (
                            <Link
                                key={match.gameId}
                                to={`/games/${match.gameId}`}
                                className="
                                    grid min-h-14 items-center
                                    gap-3 rounded-lg
                                    border border-[#ded0c1]
                                    bg-[#fffaf3]/85
                                    px-4 py-3
                                    transition-colors
                                    hover:bg-[#f3e9dc]
                                    sm:grid-cols-[1.2fr_1.3fr_1fr_auto_auto]
                                "
                            >
                                <span
                                    className="
                                        truncate font-serif
                                        font-bold text-[#28322e]
                                    "
                                >
                                    vs {match.opponentDisplayName
                                        || match.opponentUsername}
                                </span>

                                <span
                                    className="
                                        flex items-center gap-2
                                        text-sm text-[#645e56]
                                    "
                                >
                                    <CalendarDays size={16} />

                                    {new Date(
                                        match.finishedAt
                                        ?? match.startedAt
                                    ).toLocaleString()}
                                </span>

                                <span
                                    className="
                                        flex items-center gap-2
                                        text-sm text-[#645e56]
                                    "
                                >
                                    <Network size={16} />

                                    {match.moveCount} moves
                                </span>

                                <span
                                    className={`
                                        rounded-full px-4 py-1
                                        text-center text-xs
                                        font-bold
                                        ${resultStyles[result]}
                                    `}
                                >
                                    {result}
                                </span>

                                <ArrowRight
                                    size={19}
                                    className="text-[#75634e]"
                                />
                            </Link>
                        );
                    })}
                </div>
            )}
        </section>
    );
}
