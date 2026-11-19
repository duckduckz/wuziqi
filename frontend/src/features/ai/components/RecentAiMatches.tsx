import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { ArrowRight, History } from 'lucide-react';

import { AiMatchResult, GameStatus, type AiMatchSummary } from '@/types/api';

import { Panel, Spinner } from '@/components/ui';

import { queryKeys } from '@/lib/api/queryKeys';
import { toApiError } from '@/lib/api/apiError';

import { aiApi } from '../api/aiApi';
import { getDifficultyName } from '../utils/aiDifficulty';

function getResultLabel(
    match: AiMatchSummary
): string {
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

export function RecentAiMatches() {
    const matchesQuery = useQuery({
        queryKey: queryKeys.ai.recent(20),

        queryFn: ({ signal }) =>
            aiApi.getAiGames(20, signal),

        staleTime: 15_000,
    });

    return (
        <Panel title="Recent AI Matches">
            {matchesQuery.isPending ? (
                <div className="flex justify-center py-6">
                    <Spinner
                        size="md"
                        label="Loading recent matches"
                    />
                </div>
            ) : matchesQuery.isError ? (
                <div className="space-y-3">
                    <p role="alert" className="text-sm text-rose-300">
                        {toApiError(matchesQuery.error).message}
                    </p>

                    <button
                        type="button"
                        onClick={() => {
                            void matchesQuery.refetch();
                        }}
                        className="text-sm text-cyan-300 hover:underline"
                    >
                        Try again
                    </button>
                </div>
            ) : matchesQuery.data.length === 0 ? (
                <p className="text-sm text-slate-300">
                    No AI matches yet. Start your first challenge!
                </p>
            ) : (
                <div className="space-y-2">
                    {matchesQuery.data.map((match) => (
                        <Link
                            key={match.id}
                            to={`/ai/${match.id}`}
                            className="
                                flex items-center justify-between
                                gap-3 rounded-xl border
                                border-white/10
                                bg-[#0b2042]/70 p-3
                                transition-colors
                                hover:border-cyan-400/50
                                hover:bg-[#102e5a]
                            "
                        >
                            <div className="flex min-w-0 items-center gap-3">
                                <History
                                    size={19}
                                    className="shrink-0 text-cyan-300"
                                />

                                <div className="min-w-0">
                                    <p className="font-semibold text-white">
                                        {getDifficultyName(match.difficulty)}
                                    </p>

                                    <p className="mt-1 text-xs text-slate-400">
                                        {new Date(
                                            match.startedAt
                                        ).toLocaleString()}
                                        {' · '}
                                        {match.lastMoveNumber} moves
                                    </p>
                                </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-2">
                                <span
                                    className="
                                        text-xs font-semibold
                                        text-cyan-200
                                    "
                                >
                                    {getResultLabel(match)}
                                </span>

                                <ArrowRight
                                    size={16}
                                    className="text-cyan-300"
                                />
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </Panel>
    );
}