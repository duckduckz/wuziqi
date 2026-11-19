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
}

export function GamePlayerCard({
    userId,
    color,
    isHost,
    isTurn,
    isWinner,
    isSelf,
}: GamePlayerCardProps) {
    const playerQuery = useQuery({
        queryKey: queryKeys.players.profile(userId),

        queryFn: ({ signal }) =>
            playersApi.getById(userId, signal),

        staleTime: 30_000,
    });

    const player = playerQuery.data;
    const name = player?.displayName || player?.userName || userId.slice(0, 8);

    const isBlack = color === 'black';

    return (
        <div
            className={`
                rounded-xl border p-3
                transition-all duration-200
                ${
                    isTurn
                        ? 'border-cyan-300 bg-cyan-400/10 shadow-[0_0_16px_rgba(0,220,245,0.22)]'
                        : 'border-white/15 bg-[#10244a]/70'
                }
            `}
        >
            <div className="flex items-center gap-3">
                <Avatar
                    name={name}
                    src={player?.avatarUrl}
                    size="md"
                />

                <div className="min-w-0 flex-1">
                    <Link
                        to={`/players/${userId}`}
                        className="block truncate text-sm font-bold text-white hover:text-cyan-200"
                    >
                        {name}
                        {isSelf && (
                            <span className="ml-1 text-xs font-normal text-cyan-300">
                                (You)
                            </span>
                        )}
                    </Link>

                    {player && (
                        <p className="text-xs text-slate-300">
                            Rating {player.stats.rating}
                        </p>
                    )}

                    {isHost && (
                        <span className="inline-flex items-center gap-1 text-xs text-amber-300">
                            <Crown size={12} />
                            Host
                        </span>
                    )}

                    {isWinner && (
                        <p className="text-xs font-bold text-amber-300">
                            Winner
                        </p>
                    )}
                </div>

                <span
                    aria-label={`${color} stone`}
                    className={`
                        h-7 w-7 shrink-0 rounded-full border
                        ${
                            isBlack
                                ? 'border-slate-500 bg-gradient-to-br from-slate-600 to-black'
                                : 'border-slate-300 bg-gradient-to-br from-white to-slate-300'
                        }
                    `}
                />
            </div>

            <p
                className={`
                    mt-2 text-xs
                    ${isTurn ? 'text-emerald-300' : 'text-slate-400'}
                `}
            >
                {isTurn ? 'Current turn' : isWinner ? 'Match winner' : 'Player'}
            </p>
        </div>
    );
}