import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { ArrowRight, CalendarDays, Network } from 'lucide-react';
import { GameResult, type GameHistoryItem } from '@/types/api';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { playersApi } from '@/lib/api/playerApi';
import { queryKeys } from '@/lib/api/queryKeys';
import { toApiError } from '@/lib/api/apiError';

const PAGE_SIZE = 4;

function resultLabel(match: GameHistoryItem, userId: string): string {
    if (!match.finishedAt) return 'In Progress';
    if (match.result === GameResult.Draw) return 'Draw';
    return match.winnerUserId === userId ? 'Victory' : 'Defeat';
}

export function RecentOnlineMatches() {
    const { user } = useAuth();
    const userId = user?.id;
    const pageQuery = { page: 1, pageSize: PAGE_SIZE };

    const matchesQuery = useQuery({
        queryKey: queryKeys.players.history(userId ?? 'missing', pageQuery),
        queryFn: ({ signal }) => {
            if (!userId) throw new Error('User is not available.');
            return playersApi.getGameHistory(userId, pageQuery, signal);
        },
        enabled: Boolean(userId),
        staleTime: 15_000,
    });

    return (
        <section className="ink-play__history" aria-labelledby="recent-online-matches">
            <h2 className="ink-play__brush-heading" id="recent-online-matches">Recent Online Matches</h2>

            {matchesQuery.isPending && (
                <p className="ink-play__history-message" role="status">Loading online match history...</p>
            )}
            {matchesQuery.isError && (
                <div className="ink-play__history-message" role="alert">
                    {toApiError(matchesQuery.error).message}{' '}
                    <button type="button" onClick={() => void matchesQuery.refetch()}>Retry</button>
                </div>
            )}
            {matchesQuery.isSuccess && matchesQuery.data.items.length === 0 && (
                <p className="ink-play__history-message">No online matches yet. Your first match will appear here.</p>
            )}
            {matchesQuery.isSuccess && userId && (
                <div className="ink-play__history-list">
                    {matchesQuery.data.items.map((match) => {
                        const result = resultLabel(match, userId);
                        return (
                            <Link key={match.gameId} to={`/games/${match.gameId}`} className="ink-play__history-row">
                                <span className="ink-play__history-subject">
                                    <strong>vs {match.opponentDisplayName || match.opponentUsername}</strong>
                                </span>
                                <span className="ink-play__history-info">
                                    <CalendarDays size={17} aria-hidden="true" />
                                    {new Date(match.finishedAt ?? match.startedAt).toLocaleString()}
                                </span>
                                <span className="ink-play__history-info">
                                    <Network size={17} aria-hidden="true" />
                                    {match.moveCount} moves
                                </span>
                                <span className="ink-play__history-outcome" data-result={result}>{result}</span>
                                <ArrowRight size={18} className="ink-play__history-arrow" aria-hidden="true" />
                            </Link>
                        );
                    })}
                </div>
            )}
        </section>
    );
}
