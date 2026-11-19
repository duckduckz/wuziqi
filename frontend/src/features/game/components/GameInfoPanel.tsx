import {
    CalendarDays,
    Eye,
    Globe2,
    Hash,
    ListOrdered,
} from 'lucide-react';

import { Panel } from '@/components/ui';

import {
    GameStatus,
    RoomVisibility,
    type GameDetails,
    type RoomDetails,
} from '@/types/api';

interface GameInfoPanelProps {
    game: GameDetails;
    room?: RoomDetails;
}

export function GameInfoPanel({
    game,
    room,
}: GameInfoPanelProps) {
    const details = [
        {
            label: 'Game ID',
            value: game.gameId.slice(0, 8),
            icon: Hash,
        },
        {
            label: 'Room',
            value: room?.name ?? game.roomId.slice(0, 8),
            icon: Globe2,
        },
        {
            label: 'Mode',
            value: 'Standard (15×15)',
            icon: ListOrdered,
        },
        {
            label: 'Visibility',
            value: room
                ? room.visibility === RoomVisibility.Public
                    ? 'Public'
                    : 'Private'
                : 'Unknown',
            icon: Globe2,
        },
        {
            label: 'Spectators',
            value: room
                ? String(room.spectatorCount)
                : 'Unknown',
            icon: Eye,
        },
        {
            label: 'Started',
            value: new Date(game.startedAt).toLocaleString(),
            icon: CalendarDays,
        },
        {
            label: 'Status',
            value: game.status === GameStatus.Active
                ? 'Playing'
                : 'Finished',
            icon: ListOrdered,
        },
    ];

    return (
        <Panel title="Game Information" tone="glow">
            <dl className="divide-y divide-white/10">
                {details.map((detail) => {
                    const Icon = detail.icon;

                    return (
                        <div
                            key={detail.label}
                            className="flex items-center justify-between gap-3 py-2.5"
                        >
                            <dt className="flex items-center gap-2 text-xs text-slate-300">
                                <Icon
                                    size={15}
                                    className="text-cyan-300"
                                />
                                {detail.label}
                            </dt>

                            <dd className="min-w-0 truncate text-right text-xs font-semibold text-white">
                                {detail.value}
                            </dd>
                        </div>
                    );
                })}
            </dl>
        </Panel>
    );
}