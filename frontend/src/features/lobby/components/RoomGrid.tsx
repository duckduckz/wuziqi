import type { RoomListItem } from '@/types/api';
import { EmptyState } from '@/components/ui/EmptyState';
import { RoomCard } from './RoomCard';

interface RoomGridProps {
    rooms: RoomListItem[];
    currentRoomId: string | null;
    hasActiveRoom: boolean;
    joiningRoomId?: string | null;
    searchText: string;
    onJoin: (room: RoomListItem) => void;
}

export function RoomGrid({
    rooms,
    currentRoomId,
    hasActiveRoom,
    joiningRoomId = null,
    searchText,
    onJoin,
}: RoomGridProps) {
    if (rooms.length === 0) {
        return (
            <EmptyState
                title="No matching rooms"
                description={
                    searchText.trim()
                        ? 'No rooms on this page match your search.'
                        : 'No rooms match the selected filters yet.'
                }
            />
        );
    }

    return (
        <div
            className="
                grid grid-cols-1 gap-4
                sm:grid-cols-2 xl:grid-cols-3
            "
        >
            {rooms.map((room) => (
                <RoomCard
                    key={room.roomId}
                    room={room}
                    currentRoomId={currentRoomId}
                    hasActiveRoom={hasActiveRoom}
                    isJoining={joiningRoomId === room.roomId}
                    onJoin={onJoin}
                />
            ))}
        </div>
    );
}
