import {
    ArrowLeft,
    Crown,
    LockKeyhole,
    Settings2,
    Users,
} from 'lucide-react';

import { Link } from 'react-router';
import { Button, Panel } from '@/components/ui';
import {
    RoomStatus,
    RoomVisibility,
    type RoomDetails,
} from '@/types/api';

interface RoomHeaderProps {
    room: RoomDetails;
    isHost: boolean;
    onOpenSettings: () => void;
    onLeave: () => void;
}

export function RoomHeader({
    room,
    isHost,
    onOpenSettings,
    onLeave,
}: RoomHeaderProps) {
    const isWaiting = room.status === RoomStatus.Waiting;
    const isPostGame = room.status === RoomStatus.Finished;
    const canEditSettings = isWaiting || isPostGame;
    const isPrivate = room.visibility === RoomVisibility.Private;

    return (
        <div className="space-y-4">
            <Link
                to="/lobby"
                className="inline-flex items-center gap-2 text-sm text-cyan-200 hover:text-cyan-100"
            >
                <ArrowLeft size={17} />
                Back to Lobby
            </Link>

            <Panel tone="glow">
                <div className="flex flex-wrap items-center justify-between gap-5">
                    <div className="flex min-w-0 items-center gap-4">
                        <div className="rounded-full border border-amber-400/40 bg-amber-400/10 p-3 text-amber-300">
                            <Crown size={28} />
                        </div>

                        <div className="min-w-0">
                            <h1 className="truncate text-2xl font-bold text-white">
                                {room.name}
                            </h1>

                            <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-300">
                                <span className="inline-flex items-center gap-1">
                                    <LockKeyhole size={13} />
                                    {isPrivate ? 'Private' : 'Public'}
                                </span>

                                <span className="inline-flex items-center gap-1">
                                    <Users size={13} />
                                    {room.playerCount}/{room.maxPlayers} players
                                </span>

                                <span>
                                    Standard 15×15
                                </span>

                                <span className={isWaiting ? 'text-emerald-300' : 'text-amber-300'}>
                                    {isWaiting ? 'Waiting' : isPostGame ? 'Between Matches' : room.status === RoomStatus.Playing ? 'Playing' : 'Closed'}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {isHost && canEditSettings && (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={onOpenSettings}
                            >
                                <Settings2 size={16} />
                                Settings
                            </Button>
                        )}

                        <Button
                            variant="danger"
                            size="sm"
                            onClick={onLeave}
                        >
                            Leave Room
                        </Button>
                    </div>
                </div>
            </Panel>
        </div>
    );
}