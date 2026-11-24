import { useQuery } from '@tanstack/react-query';

import { Crown } from 'lucide-react';

import { Avatar } from '@/components/ui';

import { playersApi } from '@/lib/api/playerApi';
import { queryKeys } from '@/lib/api/queryKeys';

import type {
    GameDetails,
    Guid,
} from '@/types/api';

import { RatingChangeDisplay } from './RatingChangeDisplay';

interface GameResultPlayerCardProps {
    game: GameDetails;
    playerId: Guid;
    color: 'black' | 'white';
    isWinner: boolean;
    isViewer: boolean;

    fallbackName?: string;
    isGuest?: boolean;

}

export function GameResultPlayerCard({
    game,
    playerId,
    color,
    isWinner,
    isViewer,
    fallbackName,
    isGuest = false,
}: GameResultPlayerCardProps) {
    const playerQuery = useQuery({
        queryKey: queryKeys.players.profile(
            playerId
        ),

        queryFn: ({ signal }) =>
            playersApi.getById(
                playerId,
                signal
            ),

        enabled: !isGuest,
        retry: false,

        staleTime: 60_000,
    });

    const player = playerQuery.data;

    const name =
        player?.displayName ||
        player?.userName ||
        fallbackName ||
        playerId.slice(0, 8);

    return (
        <article
            data-testid={`result-player-${color}`}
            data-winner={isWinner}
            className="ink-result__player"
        >
            {isWinner && (
                <span className="ink-result__winner-label">
                    <Crown
                        size={14}
                        aria-hidden="true"
                    />

                    Winner
                </span>
            )}

            <Avatar
                name={name}
                src={player?.avatarUrl}
                size="lg"
                className="ink-result__player-avatar"
            />

            <h3 className="ink-result__player-name">
                {name}

                {isViewer && (
                    <span className="ink-result__you">
                        {' '}(You)
                    </span>
                )}
            </h3>

            <div className="ink-result__player-color">
                <span
                    aria-label={`${color} stone`}
                    className="ink-result__stone"
                    data-color={color}
                />

                <span>
                    {color === 'black'
                        ? 'Black'
                        : 'White'}
                </span>
            </div>

            <RatingChangeDisplay
                game={game}
                playerId={playerId}
                isWinner={isWinner}
            />
        </article>
    );
}
