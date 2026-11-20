import { useState } from 'react';

import {
    ArrowRight,
    LogOut,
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

const CURRENT_ROOM_BANNER =
    '/assets/ink/banners/current-room.webp';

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
                    ink-action-banner
                    ink-action-banner--current
                "
                data-kind="current-room"
                aria-label="Current Room"
            >
                {/* Background artwork already contains the title. */}
                <img
                    src={CURRENT_ROOM_BANNER}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="
                        ink-action-banner__art
                        ink-action-banner__current-art
                    "
                />

                {/* Only dynamic room information and actions. */}
                <div className="ink-action-banner__current-content">
                    <p
                        title={room?.name ?? undefined}
                        className="ink-action-banner__current-name"
                    >
                        {room?.name ?? 'Loading room...'}
                    </p>

                    <div className="ink-action-banner__current-actions">
                        <Link
                            to={returnUrl}
                            className="ink-action-banner__return"
                        >
                            {isGameActive
                                ? 'Return to Game'
                                : 'Return to Room'}

                            <ArrowRight
                                size={14}
                                aria-hidden="true"
                            />
                        </Link>

                        <span
                            className="ink-action-banner__action-divider"
                            aria-hidden="true"
                        />

                        <button
                            type="button"
                            className="ink-action-banner__leave"
                            disabled={isLeaving}
                            onClick={() => {
                                setError(null);
                                setConfirmOpen(true);
                            }}
                        >
                            <LogOut
                                size={14}
                                aria-hidden="true"
                            />

                            Leave
                        </button>
                    </div>
                </div>
            </article>

            {/* Leave confirmation: keep existing behavior. */}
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