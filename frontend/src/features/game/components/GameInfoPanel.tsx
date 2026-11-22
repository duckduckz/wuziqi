import { CalendarDays, Eye, Globe2, Hash, ListOrdered } from 'lucide-react';
import { Badge, InkInfoList, InkSectionTitle, type InkInfoItem } from '@/components/ui';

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
    const isActive =
        game.status === GameStatus.Active;

    const details: InkInfoItem[] = [
        {
            id: 'game-id',
            label: 'Game ID',
            value: game.gameId.slice(0, 8),
            icon: <Hash size={14} />,
        },
        {
            id: 'room',
            label: 'Room',
            value:
                room?.name ??
                game.roomId.slice(0, 8),
            icon: <Globe2 size={14} />,
        },
        {
            id: 'mode',
            label: 'Mode',
            value: 'Standard 15×15',
            icon: <ListOrdered size={14} />,
        },
        {
            id: 'visibility',
            label: 'Visibility',
            value: room
                ? room.visibility === RoomVisibility.Public
                    ? 'Public'
                    : 'Private'
                : 'Unknown',
            icon: <Globe2 size={14} />,
        },
        {
            id: 'spectators',
            label: 'Spectators',
            value: room
                ? String(room.spectatorCount)
                : 'Unknown',
            icon: <Eye size={14} />,
        },
        {
            id: 'started',
            label: 'Started',
            value: new Date(
                game.startedAt
            ).toLocaleString(),
            icon: <CalendarDays size={14} />,
        },
        {
            id: 'status',
            label: 'Status',
            value: (
                <Badge
                    tone={isActive ? 'success' : 'neutral'}
                >
                    {isActive ? 'Playing' : 'Finished'}
                </Badge>
            ),
            icon: <ListOrdered size={14} />,
        },
    ];

    return (
        <section
            className="ink-game__section ink-game__info"
            aria-label="Game Information"
        >
            <InkSectionTitle>
                Game Information
            </InkSectionTitle>

            <InkInfoList items={details} />
        </section>
    );
}
