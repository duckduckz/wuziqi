import { Link } from 'react-router';
import { Info } from 'lucide-react';

import { Avatar } from '@/components/ui';

import {
    PresenceStatus,
    type RankedLeaderboardPlayer,
} from '@/types/api';

import { RankPosition } from './RankPosition';
import { RatingChange } from './RatingChange';

interface LeaderboardTableProps {
    players: RankedLeaderboardPlayer[];
    currentUserId?: string;
    showTrend?: boolean;
}

export function LeaderboardTable({
    players,
    currentUserId,
    showTrend = true,
}: LeaderboardTableProps) {
    return (
        <div className="ink-leaderboard__table-scroll">
            <table className="ink-leaderboard__table">
                <caption className="sr-only">
                    Global player rankings
                </caption>

                <thead>
                    <tr>
                        <th scope="col">Rank</th>

                        <th scope="col">Player</th>

                        <th scope="col">
                            <span className="ink-leaderboard__column-label">
                                Rating

                                <span
                                    title={
                                        showTrend
                                            ? 'Elo rating at the selected date'
                                            : 'Current Elo rating'
                                    }
                                    tabIndex={0}
                                >
                                    <Info size={13} />
                                </span>
                            </span>
                        </th>

                        <th scope="col">Win Rate</th>

                        <th scope="col">Total Games</th>

                        <th scope="col">Wins</th>
                        {showTrend && (
                            <th scope="col">
                                <span className="ink-leaderboard__column-label">
                                    Trend

                                    <span
                                        title="Rating change over the preceding 30 days"
                                        tabIndex={0}
                                    >
                                        <Info size={13} />
                                    </span>
                                </span>
                            </th>
                        )}
                    </tr>
                </thead>

                <tbody>
                    {players.map((player) => {
                        const name =
                            player.displayName ||
                            player.username;

                        const isOnline =
                            player.presenceStatus == null
                                ? undefined
                                : player.presenceStatus !==
                                    PresenceStatus.Offline;

                        return (
                            <tr
                                key={player.userId}
                                data-rank={player.position}
                                data-current-player={
                                    player.userId ===
                                    currentUserId
                                }
                            >
                                <td>
                                    <RankPosition
                                        position={
                                            player.position
                                        }
                                    />
                                </td>

                                <td>
                                    <Link
                                        to={`/players/${player.userId}`}
                                        className="ink-leaderboard__player"
                                    >
                                        <Avatar
                                            name={name}
                                            src={
                                                player.avatarUrl ||
                                                null
                                            }
                                            size="sm"
                                            online={isOnline}
                                        />

                                        <span>
                                            {name}
                                        </span>
                                    </Link>
                                </td>

                                <td className="ink-leaderboard__rating">
                                    {player.rating.toLocaleString()}
                                </td>

                                <td>
                                    {player.winRatePercent.toFixed(1)}%
                                </td>

                                <td>
                                    {player.gamesPlayed.toLocaleString()}
                                </td>

                                <td>
                                    {player.wins.toLocaleString()}
                                </td>

                                {showTrend && (
                                    <td>
                                        <RatingChange
                                            change={player.ratingChange}
                                        />
                                    </td>
                                )}
                            </tr>
                        );
                    })}

                    {players.length === 0 && (
                        <tr>
                            <td
                                colSpan={showTrend ? 7 : 6}
                                className="ink-leaderboard__empty"
                            >
                                No matching players found.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}