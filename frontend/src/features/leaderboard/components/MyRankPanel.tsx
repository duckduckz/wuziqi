import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';

import { Avatar, InkSectionTitle } from '@/components/ui';
import { PresenceStatus, type Guid } from '@/types/api';
import { playersApi } from '@/lib/api/playerApi';
import { queryKeys } from '@/lib/api/queryKeys';
import { toApiError } from '@/lib/api/apiError';

import { usePlayerProfile } from '@/features/profile/hooks/usePlayerProfile';
import { RatingChart } from '@/features/profile/components/RankedPerformance';
import { useMyRank } from '../hooks/useLeaderboard';
import { getMonthStartUtc } from '../utils/leaderboardUtils';
import { RatingChange } from './RatingChange';

interface MyRankPanelProps {
    userId?: Guid;
}

function getPresenceLabel(
    presence: PresenceStatus | undefined
): string {
    switch (presence) {
        case PresenceStatus.Online:
            return 'Online';

        case PresenceStatus.InLobby:
            return 'In Lobby';

        case PresenceStatus.InRoom:
            return 'In Room';

        case PresenceStatus.Playing:
            return 'Playing';

        case PresenceStatus.Offline:
            return 'Offline';

        default:
            return 'Status unavailable';
    }
}

export function MyRankPanel({
    userId,
}: MyRankPanelProps) {
    const ranking = useMyRank(userId);

    const profile = usePlayerProfile(
        userId,
        true
    );

    const monthStart = getMonthStartUtc();

    const history = useQuery({
        queryKey: [
            ...queryKeys.players.ratingHistory(
                userId ?? 'anonymous',
                30
            ),
            'calendar-month',
            monthStart,
        ],

        queryFn: ({ signal }) => {
            if (!userId) {
                throw new Error(
                    'Player is unavailable.'
                );
            }

            return playersApi.getRatingHistory(
                userId,
                {
                    from: monthStart,
                    take: 100,
                },
                signal
            );
        },

        enabled: Boolean(userId),
        staleTime: 30_000,
        refetchInterval: 30_000,
    });

    const points = history.data ?? [];

    const change =
        points.length > 0
            ? points[points.length - 1].newRating -
                points[0].oldRating
            : 0;

    const player = ranking.data;

    const presence =
        profile.data?.presenceStatus;

    const online =
        presence === undefined
            ? undefined
            : presence !== PresenceStatus.Offline;

    return (
        <section className="ink-leaderboard__my-rank">
            <div className="ink-leaderboard__section-heading">
                <InkSectionTitle>
                    My Rank
                </InkSectionTitle>

                <span
                    className="ink-leaderboard__heading-line"
                    aria-hidden="true"
                />
            </div>

            {!userId && (
                <div className="ink-leaderboard__empty">
                    <p>
                        Sign in to view your personal ranking.
                    </p>

                    <Link
                        to="/login"
                        className="ink-leaderboard__text-link"
                    >
                        Sign In
                    </Link>
                </div>
            )}

            {userId && ranking.isPending && (
                <p role="status">
                    Loading your ranking...
                </p>
            )}

            {userId && ranking.isError && (
                <div
                    role="alert"
                    className="ink-leaderboard__error"
                >
                    {toApiError(ranking.error).message}

                    <button
                        type="button"
                        className="ink-leaderboard__text-link"
                        onClick={() =>
                            void ranking.refetch()
                        }
                    >
                        Retry
                    </button>
                </div>
            )}

            {userId && player && (
                <>
                    <div className="ink-leaderboard__my-identity">
                        <Link to="/profile">
                            <Avatar
                                name={
                                    player.displayName ||
                                    player.username
                                }
                                src={
                                    player.avatarUrl ||
                                    null
                                }
                                size="md"
                                online={online}
                            />
                        </Link>

                        <div>
                            <Link
                                to="/profile"
                                className="ink-leaderboard__my-name"
                            >
                                {player.displayName ||
                                    player.username}
                            </Link>

                            <p
                                className="ink-leaderboard__presence"
                                data-online={online}
                            >
                                {getPresenceLabel(presence)}
                            </p>
                        </div>
                    </div>

                    <dl className="ink-leaderboard__my-stats">
                        <div>
                            <dt>Rank</dt>

                            <dd className="ink-leaderboard__my-position">
                                #{player.position}
                            </dd>
                        </div>

                        <div>
                            <dt>Rating</dt>

                            <dd>
                                {player.rating.toLocaleString()}
                            </dd>
                        </div>

                        <div>
                            <dt>Win Rate</dt>

                            <dd>
                                {player.winRatePercent.toFixed(1)}%
                            </dd>
                        </div>

                        <div>
                            <dt>Total Games</dt>

                            <dd>
                                {player.gamesPlayed.toLocaleString()}
                            </dd>
                        </div>
                    </dl>

                    <div className="ink-leaderboard__my-trend">
                        <div className="ink-leaderboard__trend-heading">
                            <h4>
                                Rating Trend

                                <span>
                                    {' '}(This Month)
                                </span>
                            </h4>

                            <div>
                                <strong>
                                    {player.rating.toLocaleString()}
                                </strong>

                                {history.isSuccess && (
                                    <RatingChange
                                        change={change}
                                    />
                                )}
                            </div>
                        </div>

                        {history.isPending && (
                            <p role="status">
                                Loading rating history...
                            </p>
                        )}

                        {history.isError && (
                            <div
                                role="alert"
                                className="ink-leaderboard__error"
                            >
                                {toApiError(
                                    history.error
                                ).message}
                            </div>
                        )}

                        {history.isSuccess && (
                            <RatingChart
                                history={points}
                                compact
                            />
                        )}

                        {points.length === 100 && (
                            <p className="ink-leaderboard__muted">
                                Latest 100 rating changes.
                            </p>
                        )}
                    </div>
                </>
            )}
        </section>
    );
}