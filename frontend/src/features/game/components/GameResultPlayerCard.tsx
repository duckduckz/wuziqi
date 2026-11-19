import { useQuery } from '@tanstack/react-query';
import { Crown } from 'lucide-react';

import { Avatar } from '@/components/ui';
import { playersApi } from '@/lib/api/playerApi';
import { queryKeys } from '@/lib/api/queryKeys';

import type { GameDetails, Guid } from '@/types/api';

import { RatingChangeDisplay } from './RatingChangeDisplay';

interface GameResultPlayerCardProps {
    game: GameDetails;
    playerId: Guid;
    color: 'black' | 'white';
    isWinner: boolean;
    isViewer: boolean;
}

export function GameResultPlayerCard({
    game,
    playerId,
    color,
    isWinner,
    isViewer,
}: GameResultPlayerCardProps) {
    const playerQuery = useQuery({
        queryKey: queryKeys.players.profile(playerId),
        queryFn: ({ signal }) =>
            playersApi.getById(playerId, signal),
        staleTime: 60_000,
    });

    const player = playerQuery.data;

    const name =
        player?.displayName ||
        player?.userName ||
        playerId.slice(0, 8);

    const isBlack = color === 'black';

    return (
        <article
            data-testid={`result-player-${color}`}
            className={`
                relative flex min-w-0 flex-col
                items-center rounded-2xl border
                px-3 pb-4 pt-5 text-center
                transition-colors
                ${
                    isWinner
                        ? `
                            border-amber-300/80
                            bg-gradient-to-b
                            from-amber-400/20
                            via-[#122648]/90
                            to-[#081934]/95
                            shadow-[0_0_25px_rgba(245,158,11,0.24)]
                        `
                        : `
                            border-sky-400/35
                            bg-gradient-to-b
                            from-[#153466]/85
                            to-[#081934]/95
                        `
                }
            `}
        >
            {isWinner && (
                <div
                    className="
                        absolute -top-3 left-1/2
                        -translate-x-1/2 rounded-full
                        border border-amber-200/70
                        bg-gradient-to-r
                        from-amber-600 to-yellow-400
                        px-3 py-1 text-xs font-bold
                        text-slate-950 shadow-lg
                    "
                >
                    <span className="flex items-center gap-1">
                        <Crown size={13} />
                        Winner
                    </span>
                </div>
            )}

            <div className="relative mt-2">
                {isWinner && (
                    <Crown
                        size={27}
                        fill="currentColor"
                        className="
                            absolute -top-6 left-1/2
                            -translate-x-1/2
                            text-amber-300
                            drop-shadow-[0_0_8px_rgba(251,191,36,0.8)]
                        "
                    />
                )}

                <Avatar
                    name={name}
                    src={player?.avatarUrl}
                    size="lg"
                    className={
                        isWinner
                            ? 'ring-4 ring-amber-300/80 shadow-[0_0_20px_rgba(251,191,36,0.5)]'
                            : 'ring-2 ring-sky-400/60 shadow-[0_0_12px_rgba(56,189,248,0.25)]'
                    }
                />
            </div>

            <h3 className="mt-4 max-w-full truncate text-base font-bold text-white">
                {name}
                {isViewer && (
                    <span className="ml-1 text-xs text-cyan-300">
                        (You)
                    </span>
                )}
            </h3>

            <div className="mt-2 flex items-center justify-center gap-2">
                <span
                    aria-label={`${color} stone`}
                    className={`
                        h-4 w-4 rounded-full border
                        ${
                            isBlack
                                ? 'border-slate-500 bg-gradient-to-br from-slate-600 to-black'
                                : 'border-slate-300 bg-gradient-to-br from-white to-slate-300'
                        }
                    `}
                />

                <span className="text-sm text-slate-300">
                    {isBlack ? 'Black' : 'White'}
                </span>
            </div>

            <div className="mt-4 w-full">
                <RatingChangeDisplay
                    game={game}
                    playerId={playerId}
                    isWinner={isWinner}
                />
            </div>
        </article>
    );
}
