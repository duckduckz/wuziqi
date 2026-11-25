import {
    Eye,
    Grid3X3,
    LockKeyhole,
    ArrowRight,
    Globe2,
} from 'lucide-react';

import { Link } from 'react-router';

import {
    RoomStatus,
    RoomVisibility,
    type RoomListItem,
} from '@/types/api';

import { Badge } from '@/components/ui';

interface RoomCardProps {
    room: RoomListItem;
    currentRoomId: string | null;
    hasActiveRoom: boolean;
    isJoining: boolean;
    onJoin: (room: RoomListItem) => void;
    loginRequired?: boolean;
}

function getStatusLabel(status: RoomStatus): string {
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

// function formatCreatedAt(value: string): string {
//     const date = new Date(value);

//     if (Number.isNaN(date.getTime())) {
//         return '—';
//     }

//     return date.toLocaleString(undefined, {
//         month: 'short',
//         day: 'numeric',
//         hour: '2-digit',
//         minute: '2-digit',
//     });
// }


export function RoomCard({
    room,
    currentRoomId,
    hasActiveRoom,
    isJoining,
    onJoin,
    loginRequired = false,
}: RoomCardProps) {

    const isCurrentRoom =
        currentRoomId === room.roomId;

    const isWaiting =
        room.status === RoomStatus.Waiting;

    const isPostGame =
        room.status === RoomStatus.Finished;

    const isJoinableStage =
        isWaiting || isPostGame;

    const isPlaying =
        room.status === RoomStatus.Playing;

    const canJoin =
        isJoinableStage &&
        room.playerCount < room.maxPlayers &&
        !hasActiveRoom;

    const canSpectate =
        room.visibility === RoomVisibility.Public &&
        room.allowSpectators &&
        (
            isJoinableStage ||
            (isPlaying && Boolean(room.gameId))
        );

    const spectateUrl =
        isPlaying && room.gameId
            ? `/games/${room.gameId}?spectate=1`
            : `/rooms/${room.roomId}/watch`;

    const currentRoomLink =
        isPlaying && room.gameId
            ? `/games/${room.gameId}`
            : `/rooms/${room.roomId}`;

    const isPublic =
        room.visibility === RoomVisibility.Public;

    return (
        <tr>
            <td>
                <div className="flex min-w-0 items-start gap-3">
                    <Grid3X3
                        size={20}
                        strokeWidth={1.4}
                        aria-hidden="true"
                        className="mt-0.5 shrink-0 text-[#A16F4E]"
                    />

                    <div className="min-w-0">
                        <span
                            title={room.name}
                            className="ink-lobby__room-name block"
                        >
                            {room.name}
                        </span>

                        <span className="ink-lobby__room-host block">
                            Host: {
                                room.hostDisplayName ||
                                room.hostUserName
                            }
                        </span>
                    </div>
                </div>
            </td>

            <td>
                <span className="whitespace-nowrap">
                    Standard (15×15)
                </span>
            </td>

            <td>
                <span className="inline-flex items-center gap-2">
                    {isPublic ? (
                        <Globe2
                            size={15}
                            aria-hidden="true"
                            className="text-ink-panel-muted"
                        />
                    ) : (
                        <LockKeyhole
                            size={15}
                            aria-hidden="true"
                            className="text-ink-panel-muted"
                        />
                    )}

                    <span>
                        {isPublic ? 'Public' : 'Private'}
                    </span>
                </span>

                {room.hasPassword && (
                    <span
                        title="Password protected"
                        aria-label="Password protected"
                        className="ml-1 text-ink-red"
                    >
                        *
                    </span>
                )}
            </td>

            <td>
                <span className="whitespace-nowrap">
                    {room.playerCount}/{room.maxPlayers}
                </span>
            </td>

            <td>
                <Badge
                    tone={
                        isWaiting || isPostGame
                            ? 'success'
                            : isPlaying
                                ? 'danger'
                                : 'neutral'
                    }
                >
                    {getStatusLabel(room.status)}
                </Badge>
            </td>


            <td>
                <div
                    className="
                        flex items-center justify-end
                        gap-1
                    "
                >
                    {loginRequired ? (
                        // Anonymous visitor
                        <Link
                            to="/login"
                            className="ink-lobby__room-action"
                        >
                            Log In to Play
                            <ArrowRight
                                size={15}
                                aria-hidden="true"
                            />
                        </Link>
                    ) : isCurrentRoom ? (
                        // Registered player already in this room
                        <Link
                            to={currentRoomLink}
                            className="ink-lobby__room-action"
                        >
                            Return
                            <ArrowRight
                                size={15}
                                aria-hidden="true"
                            />
                        </Link>
                    ) : (
                        <>
                            {/* Join available room */}
                            {canJoin && (
                                <button
                                    type="button"
                                    disabled={isJoining}
                                    onClick={() => onJoin(room)}
                                    className="ink-lobby__room-action"
                                >
                                    Join
                                    <ArrowRight
                                        size={15}
                                        aria-hidden="true"
                                    />
                                </button>
                            )}

                            {/* Watch available room */}
                            {canSpectate && (
                                <Link
                                    to={spectateUrl}
                                    className="ink-lobby__room-action"
                                >
                                    <Eye
                                        size={14}
                                        aria-hidden="true"
                                    />

                                    {isPlaying
                                        ? 'Watch'
                                        : 'Spectate'}
                                </Link>
                            )}

                            {/* Room is unavailable */}
                            {!canJoin && !canSpectate && (
                                <span className="ink-lobby__room-unavailable">
                                    {isJoinableStage && hasActiveRoom
                                        ? 'Already in a room'
                                        : isJoinableStage
                                            ? 'Room full'
                                            : isPlaying
                                                ? 'Watch unavailable'
                                                : 'Unavailable'}
                                </span>
                            )}
                        </>
                    )}
                </div>
            </td>

        </tr>
    );
}
