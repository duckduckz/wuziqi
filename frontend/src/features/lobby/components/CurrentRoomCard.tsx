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
            <article
                className="
                    ink-action-banner
                    ink-action-banner--current
                "
                data-kind="current-room"
                aria-label="Current Room"
            >
                {/* Decorative SVG ink painting */}
                <svg
                    className="
                        ink-action-banner__art
                        ink-action-banner__current-art
                    "
                    viewBox="0 0 760 220"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    focusable="false"
                >
                    {/* Main irregular paper wash */}
                    <path
                        d="
                            M 26 40
                            C 95 26, 158 35, 220 25
                            C 310 14, 381 35, 465 28
                            C 548 36, 612 18, 700 34
                            L 737 43
                            L 727 65
                            L 744 91
                            L 732 130
                            L 747 161
                            L 709 181
                            C 622 191, 545 181, 460 191
                            C 369 199, 280 182, 195 191
                            C 124 180, 70 191, 27 173
                            L 39 147
                            L 17 124
                            L 29 93
                            L 15 65
                            Z
                        "
                        fill="#DCE2DC"
                    />

                    {/* Pale second wash */}
                    <path
                        d="
                            M 72 54
                            Q 185 42, 300 53
                            T 528 49
                            Q 640 43, 715 64
                            L 698 156
                            Q 530 180, 383 168
                            T 75 162
                            Z
                        "
                        fill="#E9EAE5"
                        opacity="0.55"
                    />

                    {/* Distant mountains */}
                    <path
                        d="
                            M 240 152
                            L 328 83
                            L 375 123
                            L 434 70
                            L 508 138
                            L 553 104
                            L 643 162
                            Z
                        "
                        fill="#8C9C94"
                        opacity="0.15"
                    />

                    {/* Foreground ink mountains */}
                    <path
                        d="
                            M 0 172
                            L 66 120
                            L 113 153
                            L 157 93
                            L 223 163
                            L 271 138
                            L 326 185
                            Z
                        "
                        fill="#70827C"
                        opacity="0.24"
                    />

                    {/* Distant pavilion */}
                    <g
                        fill="none"
                        stroke="#647873"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        opacity="0.40"
                    >
                        <path
                            d="
                                M 97 106
                                L 145 91
                                L 189 106
                                L 179 106
                                L 145 97
                                L 111 106
                                Z
                            "
                        />

                        <path d="M 114 112 H 177" />

                        <path d="M 120 112 V 147" />

                        <path d="M 170 112 V 147" />

                        <path d="M 114 147 H 178" />

                        <path d="M 145 111 V 147" />
                    </g>

                    {/* Delicate water and brush trails */}
                    <g
                        fill="none"
                        stroke="#75877E"
                        strokeLinecap="round"
                    >
                        <path
                            d="M 28 178 Q 125 170, 213 178"
                            strokeWidth="2"
                            opacity="0.22"
                        />

                        <path
                            d="M 80 187 Q 177 181, 253 186"
                            strokeWidth="1.5"
                            opacity="0.18"
                        />

                        <path
                            d="M 478 173 Q 577 161, 687 171"
                            strokeWidth="2"
                            opacity="0.22"
                        />
                    </g>
                </svg>

                {/* Current room information */}
                <div className="ink-action-banner__current-content">
                    <h2 className="ink-action-banner__current-title">
                        Current Room
                    </h2>

                    <div className="ink-action-banner__current-details">
                        <span
                            title={room?.name}
                            className="ink-action-banner__current-name"
                        >
                            {room?.name ?? 'Loading room...'}
                        </span>

                        {room && (
                            <Badge
                                tone={
                                    room.status === RoomStatus.Playing
                                        ? 'danger'
                                        : room.status === RoomStatus.Closed
                                            ? 'neutral'
                                            : 'success'
                                }
                            >
                                {getRoomStatusLabel(room.status)}
                            </Badge>
                        )}
                    </div>

                    <div className="ink-action-banner__current-actions">
                        <Link
                            to={returnUrl}
                            className="ink-action-banner__return"
                        >
                            {isGameActive
                                ? 'Return to Game'
                                : 'Return to Room'}

                            <ArrowRight
                                size={15}
                                aria-hidden="true"
                            />
                        </Link>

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
                                size={15}
                                aria-hidden="true"
                            />

                            Leave
                        </button>
                    </div>
                </div>
            </article>

            {/* Preserve existing leave confirmation */}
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
