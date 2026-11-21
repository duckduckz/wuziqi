import type { RoomDetails } from '@/types/api';
import { RoomPlayerSlot } from './RoomPlayerSlot';

interface RoomPlayersProps {
    room: RoomDetails;
}

export function RoomPlayers({
    room,
}: RoomPlayersProps) {
    const host = room.players.find(
        (player) =>
            player.userId === room.hostUserId
    );

    const guest = room.players.find(
        (player) =>
            player.userId !== room.hostUserId
    );

    return (
        <div
            className="ink-room__players"
            aria-label="Room player slots"
        >
            <RoomPlayerSlot
                player={host}
                color="black"
            />

            <div
                className="ink-room__vs"
                aria-hidden="true"
            >
                VS
            </div>

            <RoomPlayerSlot
                player={guest}
                color="white"
            />
        </div>
    );
}