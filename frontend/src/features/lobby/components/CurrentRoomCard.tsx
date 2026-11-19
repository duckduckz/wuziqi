
import { useState } from 'react';

import {
    DoorOpen,
    LogOut,
    Users,
} from 'lucide-react';

import { Link } from 'react-router';

import {
    RoomStatus,
    type RoomDetails,
} from '@/types/api';

import {
    Button,
    Modal,
} from '@/components/ui';

import { toApiError } from '@/lib/api/apiError';

interface CurrentRoomCardProps {
    room: RoomDetails | undefined;
    roomId: string | null;
    isPlaying: boolean;
    isLeaving: boolean;
    onLeave: (roomId: string) => Promise<void>;
}

function getRoomStatusLabel(
    status: RoomStatus
): string {
    switch (status) {
        case RoomStatus.Waiting:
            return 'Waiting';

        case RoomStatus.Playing:
            return 'Playing';

        case RoomStatus.Finished:
            return 'Between Matches';

        case RoomStatus.Closed:
            return 'Closed';
    }
}

export function CurrentRoomCard({
    room,
    roomId,
    isPlaying,
    isLeaving,
    onLeave,
}: CurrentRoomCardProps) {
    const [confirmOpen, setConfirmOpen] =
        useState(false);

    const [error, setError] =
        useState<string | null>(null);

    if (!roomId) {
        return null;
    }

    const isGameActive =
        room?.status === RoomStatus.Playing &&
        Boolean(room.gameId);

    const returnUrl =
        isGameActive && room?.gameId
            ? `/games/${room.gameId}`
            : `/rooms/${roomId}`;

    async function handleLeave(): Promise<void> {
        if (!roomId || isLeaving) {
            return;
        }

        setError(null);

        try {
            await onLeave(roomId);
            setConfirmOpen(false);
        } catch (reason) {
            setError(toApiError(reason).message);
        }
    }

    return (
        <>
            <article
                className="
                    flex h-full min-h-[112px]
                    flex-wrap items-center
                    justify-between gap-3
                    rounded-2xl border
                    border-cyan-400/55
                    bg-gradient-to-br
                    from-[#153b65]
                    via-[#102d50]
                    to-[#0b1b38]
                    p-4 text-white
                    shadow-lg shadow-black/30
                "
            >
                <div
                    className="
                        flex min-w-0 flex-1
                        items-center gap-3
                    "
                >
                    <span
                        className="
                            flex h-12 w-12 shrink-0
                            items-center justify-center
                            rounded-xl border
                            border-cyan-300/35
                            bg-cyan-400/15
                            text-cyan-200
                        "
                    >
                        <DoorOpen
                            size={27}
                            aria-hidden="true"
                        />
                    </span>

                    <div className="min-w-0">
                        <h2
                            className="
                                text-sm font-bold
                                text-white
                            "
                        >
                            Current Room
                        </h2>

                        <p
                            title={room?.name}
                            className="
                                mt-1 truncate
                                text-xs font-semibold
                                text-cyan-100
                            "
                        >
                            {room?.name ?? 'Loading room...'}
                        </p>

                        {room && (
                            <p
                                className="
                                    mt-1 flex items-center
                                    gap-1 text-xs
                                    text-slate-300
                                "
                            >
                                <Users
                                    size={13}
                                    aria-hidden="true"
                                    className="shrink-0"
                                />

                                <span className="truncate">
                                    {room.playerCount}/{room.maxPlayers}
                                    {' · '}
                                    {getRoomStatusLabel(room.status)}
                                </span>
                            </p>
                        )}
                    </div>
                </div>

                <div
                    className="
                        flex shrink-0
                        items-center gap-2
                    "
                >
                    <Link
                        to={returnUrl}
                        className="
                            inline-flex min-h-9
                            items-center justify-center
                            whitespace-nowrap rounded-lg
                            bg-cyan-400 px-3
                            text-xs font-bold
                            text-slate-950
                            transition-colors
                            hover:bg-cyan-300
                            focus-visible:outline-2
                            focus-visible:outline-offset-2
                            focus-visible:outline-cyan-300
                        "
                    >
                        {isGameActive
                            ? 'Return to Game'
                            : 'Return to Room'}
                    </Link>

                    <Button
                        variant="outline"
                        size="sm"
                        disabled={isLeaving}
                        isLoading={isLeaving}
                        onClick={() => {
                            setError(null);
                            setConfirmOpen(true);
                        }}
                        className="
                            border-rose-400/45
                            text-rose-200
                            hover:border-rose-300
                            hover:bg-rose-500/10
                        "
                    >
                        <LogOut
                            size={15}
                            aria-hidden="true"
                        />

                        Leave
                    </Button>
                </div>
            </article>

            <Modal
                open={confirmOpen}
                title="Leave this room?"
                description={
                    isPlaying
                        ? 'Leaving an active game may count as a forfeit.'
                        : 'Leaving may close the room if you are its host.'
                }
                closeOnBackdrop={!isLeaving}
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
                            onClick={() => {
                                setConfirmOpen(false);
                            }}
                        >
                            Cancel
                        </Button>

                        <Button
                            variant="danger"
                            isLoading={isLeaving}
                            disabled={isLeaving}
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
