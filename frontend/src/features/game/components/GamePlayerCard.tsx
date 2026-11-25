import { useQuery } from '@tanstack/react-query';
import { Crown } from 'lucide-react';
import { Link } from 'react-router';

import { Avatar } from '@/components/ui';
import type { Guid } from '@/types/api';
import { playersApi } from '@/lib/api/playerApi';
import { queryKeys } from '@/lib/api/queryKeys';
import type { StoneColor } from '../types/board';

interface GamePlayerCardProps {
    userId: Guid;
    color: StoneColor;
    isHost: boolean;
    isTurn: boolean;
    isWinner: boolean;
    isSelf: boolean;
    fallbackName?: string;
    isGuest?: boolean;
}

export function GamePlayerCard({
    userId,
    color,
    isHost,
    isTurn,
    isWinner,
    isSelf,
    fallbackName,
    isGuest = false,
}: GamePlayerCardProps) {
    const playerQuery = useQuery({
        queryKey: queryKeys.players.profile(userId),

        queryFn: ({ signal }) =>
            playersApi.getById(
                userId,
                signal
            ),

        enabled: !isGuest,
        retry: false,

        staleTime: 30_000,
    });

    const player = playerQuery.data;


    const name =
        player?.displayName ||
        player?.userName ||
        fallbackName ||
        userId.slice(0, 8);


    return (
        <article
            className="ink-game__player"
            data-color={color}
            data-turn={isTurn}
            data-winner={isWinner}
            aria-label={`${color} player`}
        >
            <Avatar
                name={name}
                src={player?.avatarUrl}
                size="md"
                className="ink-game__player-avatar"
            />

            <div className="ink-game__player-details">

                {isGuest ? (
                    <span
                        className="ink-game__player-name"
                        title={name}
                    >
                        {name}

                        {isSelf && (
                            <span className="ink-game__you-label">
                                {' '}(You)
                            </span>
                        )}
                    </span>
                ) : (
                    <Link
                        to={`/players/${userId}`}
                        className="ink-game__player-name"
                        title={name}
                    >
                        {name}

                        {isSelf && (
                            <span className="ink-game__you-label">
                                {' '}(You)
                            </span>
                        )}
                    </Link>
                )}


                {player && (
                    <p className="ink-game__player-rating">
                        Rating {player.stats.rating}
                    </p>
                )}

                <div className="ink-game__player-labels">
                    {isHost && (
                        <span className="ink-game__host">
                            <Crown
                                size={13}
                                aria-hidden="true"
                            />

                            Host
                        </span>
                    )}

                    {isWinner && (
                        <span className="ink-game__winner">
                            Winner
                        </span>
                    )}

                    {isTurn && (
                        <span className="ink-game__turn-label">
                            Current Turn
                        </span>
                    )}
                </div>
            </div>

            <span
                aria-label={`${color} stone`}
                className="ink-game__stone"
                data-color={color}
            />
        </article>
    );
}