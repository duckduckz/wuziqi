import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { ArrowRight, History } from 'lucide-react';

import { AiMatchResult, GameStatus, type AiMatchSummary } from '@/types/api';

import { InkSectionTitle, Spinner } from '@/components/ui';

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
        <div className="ink-ai-setup__history">
            <InkSectionTitle>
                Recent AI Matches
            </InkSectionTitle>

            {matchesQuery.isPending ? (
                <div className="ink-ai-setup__loading">
                    <Spinner
                        size="md"
                        label="Loading recent matches"
                    />
                </div>
            ) : matchesQuery.isError ? (
                <div className="ink-ai-setup__history-error">
                    <p role="alert">
                        {toApiError(
                            matchesQuery.error
                        ).message}
                    </p>

                    <button
                        type="button"
                        className="ink-ai-setup__text-link"
                        onClick={() => {
                            void matchesQuery.refetch();
                        }}
                    >
                        Try again
                    </button>
                </div>
            ) : matchesQuery.data.length === 0 ? (
                <p className="ink-ai-setup__empty">
                    No AI matches yet.
                    Start your first challenge!
                </p>
            ) : (
                <ul className="ink-ai-setup__match-list">
                    {matchesQuery.data.map((match) => (
                        <li key={match.id}>
                            <Link
                                to={`/ai/${match.id}`}
                                className="ink-ai-setup__match-row"
                            >
                                <History
                                    size={19}
                                    aria-hidden="true"
                                />

                                <span className="ink-ai-setup__match-details">
                                    <strong>
                                        {getDifficultyName(
                                            match.difficulty
                                        )}
                                    </strong>

                                    <small>
                                        {new Date(
                                            match.startedAt
                                        ).toLocaleString()}
                                        {' · '}
                                        {match.lastMoveNumber}
                                        {' '}moves
                                    </small>
                                </span>

                                <span
                                    className="ink-ai-setup__match-status"
                                    data-active={
                                        match.status ===
                                        GameStatus.Active
                                    }
                                >
                                    {getResultLabel(match)}
                                </span>

                                <ArrowRight
                                    size={17}
                                    aria-hidden="true"
                                />
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}