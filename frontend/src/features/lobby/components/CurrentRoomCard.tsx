import { useState } from 'react';

import {
    ArrowRight,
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
    Badge,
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
            <article className="ink-lobby__current-room">
                <div className="flex min-w-0 items-center gap-3">
                    <DoorOpen
                        size={22}
                        className="shrink-0 text-ink-jade"
                        aria-hidden="true"
                    />

                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs text-ink-panel-muted">
                                Current Room
                            </span>

                            {room && (
                                <Badge
                                    tone={
                                        room.status === RoomStatus.Playing
                                            ? 'danger'
                                            : 'success'
                                    }
                                >
                                    {getRoomStatusLabel(room.status)}
                                </Badge>
                            )}
                        </div>

                        <p
                            title={room?.name}
                            className="ink-lobby__current-room-name truncate"
                        >
                            {room?.name ?? 'Loading room...'}
                        </p>
                    </div>

                    {room && (
                        <span
                            className="
                                ink-lobby__current-room-meta
                                hidden items-center gap-1
                                sm:inline-flex
                            "
                        >
                            <Users
                                size={14}
                                aria-hidden="true"
                            />

                            {room.playerCount}/{room.maxPlayers}
                        </span>
                    )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <Link
                        to={returnUrl}
                        className="ink-lobby__current-room-link gap-2"
                    >
                        {isGameActive
                            ? 'Return to Game'
                            : 'Return to Room'}

                        <ArrowRight
                            size={15}
                            aria-hidden="true"
                        />
                    </Link>

                    <Button
                        variant="ghost"
                        size="sm"
                        disabled={isLeaving}
                        isLoading={isLeaving}
                        onClick={() => {
                            setError(null);
                            setConfirmOpen(true);
                        }}
                        className="text-ink-red"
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
                            className="text-sm text-ink-red"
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
