import { Crown, UserRoundPlus } from 'lucide-react';
import { Link } from 'react-router';

import { Avatar } from '@/components/ui';
import type { RoomMember } from '@/types/api';

interface RoomPlayerSlotProps {
    player?: RoomMember;
    color: 'black' | 'white';
}

export function RoomPlayerSlot({
    player,
    color,
}: RoomPlayerSlotProps) {
    const isBlack = color === 'black';

    const borderClass = isBlack
        ? 'border-cyan-400/70 shadow-[0_0_22px_rgba(0,220,245,0.15)]'
        : 'border-violet-400/70 shadow-[0_0_22px_rgba(180,100,255,0.15)]';

    return (
        <div
            className={`
                flex min-h-28 flex-1 items-center gap-4
                rounded-2xl border bg-[#091b3b]/90 p-4
                ${borderClass}
            `}
        >
            {player ? (
                <>
                    <Avatar
                        name={player.displayName}
                        size="lg"
                    />

                    <div className="min-w-0 flex-1">
                        <Link
                            to={`/players/${player.userId}`}
                            className="block truncate font-bold text-white hover:text-cyan-300"
                        >
                            {player.displayName || player.userName}
                        </Link>

                        {player.isHost && (
                            <span className="mt-1 inline-flex items-center gap-1 text-xs text-amber-300">
                                <Crown size={13} />
                                Host
                            </span>
                        )}

                        <p className="mt-1 text-xs text-emerald-300">
                            Joined room
                        </p>
                    </div>
                </>
            ) : (
                <>
                    <div className="rounded-full border border-dashed border-slate-400/60 p-4 text-slate-400">
                        <UserRoundPlus size={27} />
                    </div>

                    <div className="flex-1">
                        <p className="font-medium text-slate-200">
                            Waiting for opponent...
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                            Empty player slot
                        </p>
                    </div>
                </>
            )}

            <div className="flex flex-col items-center gap-2 text-xs text-slate-300">
                <span
                    className={`
                        h-8 w-8 rounded-full border shadow-lg
                        ${
                            isBlack
                                ? 'border-slate-500 bg-gradient-to-br from-slate-600 to-black'
                                : 'border-slate-300 bg-gradient-to-br from-white to-slate-300'
                        }
                    `}
                />

                {isBlack ? 'Black' : 'White'}
            </div>
        </div>
    );
}