import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { ArrowRight, CalendarDays, Crown, Network, Shield, Sprout } from 'lucide-react';
import { AiDifficulty, AiMatchResult, GameStatus, type AiMatchSummary } from '@/types/api';
import { queryKeys } from '@/lib/api/queryKeys';
import { toApiError } from '@/lib/api/apiError';
import { aiApi } from '../api/aiApi';
import { getDifficultyName } from '../utils/aiDifficulty';

function resultLabel(match: AiMatchSummary): string {
    if (match.status === GameStatus.Active) return 'In Progress';
    switch (match.result) {
        case AiMatchResult.PlayerWon: return 'Victory';
        case AiMatchResult.BotWon: return 'Defeat';
        case AiMatchResult.Draw: return 'Draw';
        case AiMatchResult.PlayerResigned: return 'Resigned';
        default: return 'Finished';
    }
}

function DifficultyIcon({ difficulty }: { difficulty: AiMatchSummary['difficulty'] }) {
    if (difficulty === AiDifficulty.Beginner) return <Sprout size={20} aria-hidden="true" />;
    if (difficulty === AiDifficulty.Intermediate) return <Shield size={20} aria-hidden="true" />;
    return <Crown size={20} aria-hidden="true" />;
}

export function RecentAiMatches() {
    const matchesQuery = useQuery({
        queryKey: queryKeys.ai.recent(4),
        queryFn: ({ signal }) => aiApi.getAiGames(4, signal),
        staleTime: 15_000,
    });

    return (
        <section className="ink-play__history" aria-labelledby="recent-ai-matches">
            <h2 className="ink-play__brush-heading" id="recent-ai-matches">Recent Matches</h2>

            {matchesQuery.isPending && (
                <p className="ink-play__history-message" role="status">Loading recent matches...</p>
            )}
            {matchesQuery.isError && (
                <div className="ink-play__history-message" role="alert">
                    {toApiError(matchesQuery.error).message}{' '}
                    <button type="button" onClick={() => void matchesQuery.refetch()}>Retry</button>
                </div>
            )}
            {matchesQuery.isSuccess && matchesQuery.data.length === 0 && (
                <p className="ink-play__history-message">No AI matches yet.</p>
            )}
            {matchesQuery.isSuccess && (
                <div className="ink-play__history-list">
                    {matchesQuery.data.map((match) => {
                        const result = resultLabel(match);
                        return (
                            <Link key={match.id} to={`/ai/${match.id}`} className="ink-play__history-row">
                                <span className="ink-play__history-subject">
                                    <DifficultyIcon difficulty={match.difficulty} />
                                    <strong>{getDifficultyName(match.difficulty)}</strong>
                                </span>
                                <span className="ink-play__history-info">
                                    <CalendarDays size={17} aria-hidden="true" />
                                    {new Date(match.startedAt).toLocaleString()}
                                </span>
                                <span className="ink-play__history-info">
                                    <Network size={17} aria-hidden="true" />
                                    {match.lastMoveNumber} moves
                                </span>
                                <span className="ink-play__history-outcome" data-result={result}>
                                    {result}
                                </span>
                                <ArrowRight size={18} className="ink-play__history-arrow" aria-hidden="true" />
                            </Link>
                        );
                    })}
                </div>
            )}
        </section>
    );
}
