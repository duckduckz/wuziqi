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
            role="region"
            aria-label="Game rooms table"
            tabIndex={0}
            className="ink-lobby__table-scroll"
        >
            <table className="ink-lobby__table">
                <thead>
                    <tr>
                        <th scope="col">Room</th>
                        <th scope="col">Mode</th>
                        <th scope="col">Visibility</th>
                        <th scope="col">Players</th>
                        <th scope="col">Status</th>
                        <th scope="col">Created</th>
                        <th scope="col">
                            <span className="sr-only">
                                Actions
                            </span>
                        </th>
                    </tr>
                </thead>

                <tbody>
                    {rooms.map((room) => (
                        <RoomCard
                            key={room.roomId}
                            room={room}
                            currentRoomId={currentRoomId}
                            hasActiveRoom={hasActiveRoom}
                            isJoining={
                                joiningRoomId === room.roomId
                            }
                            onJoin={onJoin}
                        />
                    ))}
                </tbody>
            </table>
        </div>
    );
}
