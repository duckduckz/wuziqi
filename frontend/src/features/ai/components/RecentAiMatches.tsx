import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';

import { ArrowRight, CalendarDays, Network } from 'lucide-react';

import { AiMatchResult, GameStatus, type AiMatchSummary } from '@/types/api';

import { queryKeys } from '@/lib/api/queryKeys';
import { toApiError } from '@/lib/api/apiError';

import { aiApi } from '../api/aiApi';
import { getDifficultyName } from '../utils/aiDifficulty';

function getResult(match: AiMatchSummary) {
    if (match.status === GameStatus.Active) {
        return 'In Progress';
    }

    switch (match.result) {
        case AiMatchResult.PlayerWon:
            return 'Victory';
        case AiMatchResult.BotWon:
            return 'Defeat';
        case AiMatchResult.Draw:
            return 'Draw';
        case AiMatchResult.PlayerResigned:
            return 'Resigned';
        default:
            return 'Finished';
    }
}

const resultStyle: Record<string, string> = {
    Victory: 'bg-[#dfebd8] text-[#416d4c]',
    Defeat: 'bg-[#f4d9d2] text-[#a43b2b]',
    Draw: 'bg-[#f1e4ca] text-[#76613c]',
    Resigned: 'bg-[#e8dfd6] text-[#6f6259]',
    'In Progress': 'bg-[#dce9f0] text-[#355f78]',
    Finished: 'bg-[#e8dfd6] text-[#6f6259]',
};

export function RecentAiMatches() {
    const matchesQuery = useQuery({
        queryKey: queryKeys.ai.recent(4),
        queryFn: ({ signal }) =>
            aiApi.getAiGames(4, signal),
        staleTime: 15_000,
    });

    return (
        <section className="space-y-4">
            <div
                className="
                    flex items-center gap-4
                    border-t border-[#d9c9b9]
                    pt-5
                "
            >
                <h2
                    className="
                        rounded-sm bg-[#202c2b]
                        px-5 py-2 font-serif
                        text-lg font-bold text-white
                    "
                >
                    Recent Matches
                </h2>
            </div>

            {matchesQuery.isPending && (
                <p role="status" className="text-sm text-[#70675e]">
                    Loading recent matches...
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
                matchesQuery.data.length === 0 && (
                    <p className="text-sm text-[#70675e]">
                        No AI matches yet.
                    </p>
                )}

            {matchesQuery.isSuccess && (
                <div className="space-y-2">
                    {matchesQuery.data.map((match) => {
                        const result = getResult(match);

                        return (
                            <Link
                                key={match.id}
                                to={`/ai/${match.id}`}
                                className="
                                    grid min-h-14 items-center
                                    gap-3 rounded-lg border
                                    border-[#ded0c1]
                                    bg-[#fffaf3]/85
                                    px-4 py-3
                                    transition-colors
                                    hover:bg-[#f3e9dc]
                                    sm:grid-cols-[1.2fr_1.3fr_1fr_auto_auto]
                                "
                            >
                                <span
                                    className="
                                        font-serif font-bold
                                        text-[#28322e]
                                    "
                                >
                                    {getDifficultyName(
                                        match.difficulty
                                    )}
                                </span>

                                <span
                                    className="
                                        flex items-center gap-2
                                        text-sm text-[#645e56]
                                    "
                                >
                                    <CalendarDays size={16} />

                                    {new Date(
                                        match.startedAt
                                    ).toLocaleString()}
                                </span>

                                <span
                                    className="
                                        flex items-center gap-2
                                        text-sm text-[#645e56]
                                    "
                                >
                                    <Network size={16} />

                                    {match.lastMoveNumber} moves
                                </span>

                                <span
                                    className={`
                                        rounded-full px-4 py-1
                                        text-center text-xs
                                        font-bold
                                        ${resultStyle[result]}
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
