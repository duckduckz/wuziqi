import { Link } from 'react-router';

import { Avatar } from '@/components/ui';
import { PresenceStatus, type PeriodLeaderboardPlayer } from '@/types/api';
import { RankPosition } from './RankPosition';

interface TopPlayersListProps {
    players: PeriodLeaderboardPlayer[];
}

export function TopPlayersList({
    players,
}: TopPlayersListProps) {
    if (players.length === 0) {
        return (
            <p className="ink-leaderboard__empty">
                No ranked matches during this period.
            </p>
        );
    }

    return (
        <ol className="ink-leaderboard__top-list">
            {players.map((player) => {
                const name =
                    player.displayName ||
                    player.username;

                const online =
                    player.presenceStatus == null
                        ? undefined
                        : player.presenceStatus !==
                            PresenceStatus.Offline;

                return (
                    <li
                        key={player.userId}
                        className="ink-leaderboard__top-row"
                    >
                        <RankPosition
                            position={player.position}
                        />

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
                                online={online}
                            />

                            <div className="ink-leaderboard__top-name">
                                <strong>{name}</strong>

                                <small>
                                    {player.wins}{' '}
                                    {player.wins === 1
                                        ? 'win'
                                        : 'wins'}
                                </small>
                            </div>
                        </Link>

                        <span className="ink-leaderboard__top-rating">
                            {player.currentRating.toLocaleString()}
                        </span>
                    </li>
                );
            })}
        </ol>
    );
}