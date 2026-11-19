import type { RoomDetails } from '@/types/api';

import { RoomPlayerSlot } from './RoomPlayerSlot';

interface RoomPlayersProps {
    room: RoomDetails;
}

export function RoomPlayers({
    room,
}: RoomPlayersProps) {
    const host = room.players.find(
        (player) => player.userId === room.hostUserId
    );

    const guest = room.players.find(
        (player) => player.userId !== room.hostUserId
    );

    return (
        <div className="grid items-center gap-4 lg:grid-cols-[1fr_auto_1fr]">
            <RoomPlayerSlot
                player={host}
                color="black"
            />

            <div className="text-center text-3xl font-extrabold tracking-widest text-cyan-300">
                VS
            </div>

            <RoomPlayerSlot
                player={guest}
                color="white"
            />
        </div>
    );
}