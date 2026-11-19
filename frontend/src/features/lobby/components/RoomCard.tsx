import {
    Eye,
    LockKeyhole,
    Users,
    Globe2,
} from 'lucide-react';

import { Link } from 'react-router';

import type { RoomListItem } from '@/types/api';
import { RoomStatus, RoomVisibility } from '@/types/api';
import { Badge, Button } from '@/components/ui';
import { getRoomArtwork } from '../lib/roomArtwork';

interface RoomCardProps {
    room: RoomListItem;
    currentRoomId: string | null;
    hasActiveRoom: boolean;
    isJoining: boolean;
    onJoin: (room: RoomListItem) => void;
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

export function RoomCard({
    room,
    currentRoomId,
    hasActiveRoom,
    isJoining,
    onJoin,
}: RoomCardProps) {
    const artwork = getRoomArtwork(room.roomId);
    const ArtworkIcon = artwork.icon;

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

    return (
        <article
            className="
                overflow-hidden rounded-2xl
                border border-blue-400/30
                bg-[#0c1e3e]/95
                shadow-lg shadow-black/30
                transition-colors hover:border-cyan-400/70
            "
        >
            <div
                className={`
                    relative h-32 overflow-hidden
                    bg-gradient-to-br
                    ${artwork.gradient}
                `}
            >
                {artwork.imageUrl && (
                    <img
                        src={artwork.imageUrl}
                        alt=""
                        loading="lazy"
                        className="
                            absolute inset-0 h-full
                            w-full object-cover
                        "
                        onError={(event) => {
                            event.currentTarget.hidden = true;
                        }}
                    />
                )}

                <div
                    className="
                        absolute inset-0
                        bg-gradient-to-t
                        from-slate-950/60
                        via-transparent to-transparent
                    "
                />

                <ArtworkIcon
                    size={78}
                    aria-hidden="true"
                    className="
                        absolute right-5 bottom-1
                        text-white/35
                        drop-shadow-xl
                    "
                />

                <div className="absolute left-3 top-3">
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
                </div>

                {room.hasPassword && (
                    <div
                        className="
                            absolute right-3 top-3
                            rounded-full bg-slate-950/75
                            p-2 text-white
                        "
                        title="Password protected"
                    >
                        <LockKeyhole size={15} />
                    </div>
                )}
            </div>

            <div className="space-y-3 p-3">
                <div className="min-w-0">
                    <h3
                        className="
                            truncate text-base
                            font-bold text-white
                        "
                        title={room.name}
                    >
                        {room.name}
                    </h3>

                    <p className="mt-1 truncate text-xs text-slate-300">
                        Host: {room.hostDisplayName || room.hostUserName}
                    </p>
                </div>

                <div className="flex items-center justify-between gap-2">
                    <Badge
                        tone={
                            room.visibility === RoomVisibility.Public
                                ? 'info'
                                : 'purple'
                        }
                    >
                        {room.visibility === RoomVisibility.Public ? (
                            <Globe2 size={12} />
                        ) : (
                            <LockKeyhole size={12} />
                        )}

                        {room.visibility === RoomVisibility.Public
                            ? 'Public'
                            : 'Private'}
                    </Badge>

                    <span
                        className="
                            flex items-center gap-1
                            text-xs text-slate-300
                        "
                    >
                        <Users size={14} />

                        {room.playerCount}/{room.maxPlayers}
                    </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-slate-400">
                        Spectators: {room.spectatorCount}
                    </span>


                    {isCurrentRoom ? (
                        <Link
                            to={currentRoomLink}
                            className="
                                inline-flex min-h-9 items-center
                                rounded-lg bg-cyan-400
                                px-3 text-xs font-bold text-slate-950
                            "
                        >
                            Return
                        </Link>
                    ) : (
                        <div className="flex flex-wrap items-center justify-end gap-2">
                            {/* join as player will occupies a player slot */}
                            {canJoin && (
                                <Button
                                    size="sm"
                                    disabled={isJoining}
                                    onClick={() => onJoin(room)}
                                >
                                    Join
                                </Button>
                            )}

                            {/* spectate does not occupy a player slot */}
                            {canSpectate && (
                                <Link
                                    to={spectateUrl}
                                    className="
                                        inline-flex min-h-9 items-center
                                        gap-1 rounded-lg
                                        border border-cyan-400/50
                                        bg-[#0b2348]/80 px-3
                                        text-xs font-semibold text-cyan-100
                                        transition-colors
                                        hover:border-cyan-300
                                        hover:bg-cyan-400/15
                                    "
                                >
                                    <Eye size={15} aria-hidden="true" />
                                    {isPlaying ? 'Watch' : 'Spectate'}
                                </Link>
                            )}

                            {!canJoin && !canSpectate && (
                                <span className="text-xs text-slate-400">
                                    {isJoinableStage && hasActiveRoom
                                        ? 'Already in a room'
                                        : isJoinableStage
                                            ? 'Room full'
                                            : isPlaying
                                                ? 'Watch unavailable'
                                                : 'Unavailable'}
                                </span>
                            )}
                        </div>
                    )}

                </div>
            </div>
        </article>
    );
}
