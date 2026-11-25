import {
    CalendarDays,
    Eye,
    Globe2,
    Hash,
    Users,
} from 'lucide-react';

import { RoomVisibility, type RoomDetails } from '@/types/api';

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
            value: room.allowSpectators
                ? 'Allowed'
                : 'Disabled',
            icon: Eye,
        },
        {
            label: 'Created',
            value: new Date(
                room.createdAt
            ).toLocaleString(),
            icon: CalendarDays,
        },
    ];

    return (
        <section
            className="ink-room__section"
            aria-labelledby="room-information-heading"
        >
            <h2
                id="room-information-heading"
                className="ink-room__section-heading"
            >
                Room Information
            </h2>

            <dl className="ink-room__info-list">
                {details.map((detail) => {
                    const Icon = detail.icon;

                    return (
                        <div
                            key={detail.label}
                            className="ink-room__info-row"
                        >
                            <dt className="ink-room__info-label">
                                <Icon
                                    size={15}
                                    aria-hidden="true"
                                />

                                {detail.label}
                            </dt>

                            <dd
                                className="ink-room__info-value"
                                title={
                                    detail.label === 'Room ID'
                                        ? room.id
                                        : undefined
                                }
                            >
                                {detail.value}
                            </dd>
                        </div>
                    );
                })}
            </dl>
        </section>
    );
}
