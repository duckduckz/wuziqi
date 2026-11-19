import { Eye, Users, LogOut } from 'lucide-react';
import { Link } from 'react-router';

import { Panel } from '@/components/ui';
import { SpectatorBadge } from './SpectatorBadge';

interface SpectatorPanelProps {
    count: number;
    isSpectator: boolean;
    isLive: boolean;
    canWatchLive: boolean;
}

export function SpectatorPanel({
    count,
    isSpectator,
    isLive,
    canWatchLive,
}: SpectatorPanelProps) {
    return (
        <Panel title="Spectators">
            <div className="relative overflow-hidden rounded-xl">
                <img
                    src="/assets/decorations/moon-glow.webp"
                    alt=""
                    aria-hidden="true"
                    className="
                        pointer-events-none absolute
                        -right-8 -top-10 h-36 w-36
                        object-contain opacity-20
                    "
                />

                <div className="relative z-10 space-y-4">
                    <SpectatorBadge
                        count={count}
                        isSpectator={isSpectator}
                        isLive={isLive}
                    />

                    {isLive ? (
                        <div className="flex items-center gap-3">
                            <div
                                className="
                                    rounded-xl border
                                    border-cyan-400/25
                                    bg-cyan-400/10 p-3
                                "
                            >
                                <Eye
                                    size={22}
                                    className="text-cyan-300"
                                />
                            </div>

                            <div>
                                <p className="text-sm font-bold text-white">
                                    {count} spectator{count === 1 ? '' : 's'}
                                    {' '}watching
                                </p>

                                <p className="text-xs text-slate-400">
                                    Updated during the live match
                                </p>
                            </div>
                        </div>
                    ) : (
                        <p className="text-sm text-slate-300">
                            This match has finished.
                            The final board and move history
                            are available to review.
                        </p>
                    )}

                    {isSpectator && isLive && (
                        <div
                            className="
                                rounded-lg border
                                border-sky-400/20
                                bg-slate-950/35 p-3
                            "
                        >
                            <p className="flex items-center gap-2 text-sm font-semibold text-cyan-200">
                                <Users size={15} />
                                Spectator Mode
                            </p>

                            <p className="mt-2 text-xs leading-5 text-slate-300">
                                {canWatchLive
                                    ? 'You can watch live moves and read the move history. You cannot place stones, resign, or offer draws.'
                                    : 'Checking live spectator access...'}
                            </p>
                        </div>
                    )}

                    {isSpectator && (
                        <Link
                            to="/lobby"
                            className="
                                inline-flex min-h-9 w-full
                                items-center justify-center gap-2
                                rounded-lg border
                                border-cyan-400/35
                                bg-[#0a2344]/70
                                px-3 text-xs font-semibold
                                text-cyan-200
                                transition-colors
                                hover:bg-cyan-400/10
                            "
                        >
                            <LogOut size={15} />
                            Stop Watching
                        </Link>
                    )}

                    <p className="text-[11px] text-slate-400">
                        Live spectator count is available.
                        Individual spectator profiles are not
                        provided by the current server API.
                    </p>
                </div>
            </div>
        </Panel>
    );
}