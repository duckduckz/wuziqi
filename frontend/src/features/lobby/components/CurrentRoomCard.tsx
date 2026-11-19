import { useState } from 'react';
import { DoorOpen, LogOut, Users } from 'lucide-react';
import { Link } from 'react-router';

import type { RoomDetails } from '@/types/api';
import { RoomStatus } from '@/types/api';
import { Button, Modal, Panel } from '@/components/ui';

interface CurrentRoomCardProps {
    room: RoomDetails | undefined;
    roomId: string | null;
    isPlaying: boolean;
    isLeaving: boolean;
    onLeave: (roomId: string) => Promise<void>;
}

export function CurrentRoomCard({
    room,
    roomId,
    isPlaying,
    isLeaving,
    onLeave,
}: CurrentRoomCardProps) {
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [error, setError] = useState<string | null>(null);

    if (!roomId) {
        return null;
    }

    const gameId = room?.gameId ?? null;

    const returnUrl =
        room?.status === RoomStatus.Playing && gameId
            ? `/games/${gameId}`
            : `/rooms/${roomId}`;

    async function handleLeave() {
        if (!roomId) {
            return;
        }

        setError(null);

        try {
            await onLeave(roomId);
            setConfirmOpen(false);
        } catch (reason) {
            setError(
                reason instanceof Error
                    ? reason.message
                    : 'Could not leave the room.'
            );
        }
    }

    return (
        <>
            <Panel tone="glow">
                <div
                    className="
                        flex flex-col gap-4
                        sm:flex-row sm:items-center
                        sm:justify-between
                    "
                >
                    <div className="flex items-center gap-3">
                        <div
                            className="
                                rounded-xl bg-cyan-400/15
                                p-3 text-cyan-300
                            "
                        >
                            <DoorOpen size={24} />
                        </div>

                        <div>
                            <p className="text-xs font-semibold text-cyan-300">
                                Your Current Room
                            </p>

                            <h2 className="font-bold text-white">
                                {room?.name ?? 'Loading room...'}
                            </h2>

                            {room && (
                                <p
                                    className="
                                        mt-1 flex items-center gap-1
                                        text-xs text-slate-300
                                    "
                                >
                                    <Users size={13} />

                                    {room.playerCount}/{room.maxPlayers} players

                                    {room.status === RoomStatus.Playing
                                        ? ' · Game in progress'
                                        : room.status === RoomStatus.Finished
                                            ? ' · Between matches'
                                            : ' · Waiting'
                                    }
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <Link
                            to={returnUrl}
                            className="
                                inline-flex min-h-10 items-center
                                rounded-xl bg-cyan-400 px-4
                                text-sm font-bold text-slate-950
                                hover:bg-cyan-300
                            "
                        >
                            Return to Room
                        </Link>

                        <Button
                            variant="danger"
                            size="sm"
                            onClick={() => setConfirmOpen(true)}
                        >
                            <LogOut size={16} />
                            Leave
                        </Button>
                    </div>
                </div>
            </Panel>

            <Modal
                open={confirmOpen}
                title="Leave this room?"
                description={
                    isPlaying
                        ? 'Leaving an active game may count as a forfeit.'
                        : 'Leaving may close the room if you are its host.'
                }
                onClose={() => {
                    if (!isLeaving) {
                        setConfirmOpen(false);
                    }
                }}
            >
                <div className="space-y-4">
                    {error && (
                        <p
                            role="alert"
                            className="text-sm text-rose-300"
                        >
                            {error}
                        </p>
                    )}

                    <div className="flex justify-end gap-3">
                        <Button
                            variant="outline"
                            disabled={isLeaving}
                            onClick={() => setConfirmOpen(false)}
                        >
                            Cancel
                        </Button>

                        <Button
                            variant="danger"
                            isLoading={isLeaving}
                            onClick={() => {
                                void handleLeave();
                            }}
                        >
                            Confirm Leave
                        </Button>
                    </div>
                </div>
            </Modal>
        </>
    );
}
