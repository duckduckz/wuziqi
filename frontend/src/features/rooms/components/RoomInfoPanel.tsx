import {
    CalendarDays,
    Eye,
    Globe2,
    Hash,
    Users,
} from 'lucide-react';

import { Panel } from '@/components/ui';

import {
    RoomVisibility,
    type RoomDetails,
} from '@/types/api';

interface RoomInfoPanelProps {
    room: RoomDetails;
}

export function RoomInfoPanel({
    room,
}: RoomInfoPanelProps) {
    const details = [
        {
            label: 'Room ID',
            value: room.id.slice(0, 8),
            icon: Hash,
        },
        {
            label: 'Visibility',
            value:
                room.visibility === RoomVisibility.Public
                    ? 'Public'
                    : 'Private',
            icon: Globe2,
        },
        {
            label: 'Players',
            value: `${room.playerCount}/${room.maxPlayers}`,
            icon: Users,
        },
        {
            label: 'Spectators',
            value: room.allowSpectators ? 'Allowed' : 'Disabled',
            icon: Eye,
        },
        {
            label: 'Created',
            value: new Date(room.createdAt).toLocaleString(),
            icon: CalendarDays,
        },
    ];

    return (
        <Panel title="Room Information">
            <dl className="divide-y divide-white/10">
                {details.map((detail) => {
                    const Icon = detail.icon;

                    return (
                        <div
                            key={detail.label}
                            className="flex items-center justify-between gap-3 py-3 text-sm"
                        >
                            <dt className="flex items-center gap-2 text-slate-400">
                                <Icon size={16} className="text-cyan-300" />
                                {detail.label}
                            </dt>

                            <dd
                                className="min-w-0 truncate text-right font-medium text-white"
                                title={detail.label === 'Room ID' ? room.id : undefined}
                            >
                                {detail.value}
                            </dd>
                        </div>
                    );
                })}
            </dl>
        </Panel>
    );
}
