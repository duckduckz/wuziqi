import {
    ArrowLeft,
    Grid3X3,
    LockKeyhole,
    Settings2,
    Users,
    Globe2,
} from 'lucide-react';

import { Link } from 'react-router';
import { RoomStatus, RoomVisibility, type RoomDetails } from '@/types/api';
import { Badge } from '@/components/ui';

interface RoomHeaderProps {
    room: RoomDetails;
    isHost: boolean;
    onOpenSettings: () => void;
    onLeave: () => void;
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

export function RoomHeader({
    room,
    isHost,
    onOpenSettings,
    onLeave,
}: RoomHeaderProps) {
    const isWaiting =
        room.status === RoomStatus.Waiting;

    const isPostGame =
        room.status === RoomStatus.Finished;

    const canEditSettings =
        isWaiting || isPostGame;

    const isPrivate =
        room.visibility === RoomVisibility.Private;

    return (
        <header className="ink-room__header">
            <Link
                to="/lobby"
                className="ink-room__back-link"
            >
                <ArrowLeft
                    size={16}
                    aria-hidden="true"
                />

                Back to Lobby
            </Link>

            <div className="ink-room__header-main">
                <div className="ink-room__header-details">
                    <h1
                        className="ink-room__title"
                        title={room.name}
                    >
                        {room.name}
                    </h1>

                    <div className="ink-room__meta">
                        <span className="ink-room__meta-item">
                            {isPrivate ? (
                                <LockKeyhole
                                    size={15}
                                    aria-hidden="true"
                                />
                            ) : (
                                <Globe2
                                    size={15}
                                    aria-hidden="true"
                                />
                            )}

                            {isPrivate ? 'Private' : 'Public'}
                        </span>

                        <span className="ink-room__meta-item">
                            <Users
                                size={15}
                                aria-hidden="true"
                            />

                            {room.playerCount}/{room.maxPlayers}
                            {' '}players
                        </span>

                        <span className="ink-room__meta-item">
                            <Grid3X3
                                size={15}
                                aria-hidden="true"
                            />

                            Standard (15×15)
                        </span>

                        <Badge
                            tone={
                                isWaiting
                                    ? 'success'
                                    : isPostGame
                                        ? 'info'
                                        : room.status ===
                                            RoomStatus.Playing
                                            ? 'danger'
                                            : 'neutral'
                            }
                        >
                            {getStatusLabel(room.status)}
                        </Badge>
                    </div>
                </div>

                <div className="ink-room__header-actions">
                    {isHost && canEditSettings && (
                        <button
                            type="button"
                            className="ink-room__header-link"
                            onClick={onOpenSettings}
                        >
                            <Settings2
                                size={17}
                                aria-hidden="true"
                            />

                            Settings
                        </button>
                    )}

                    <button
                        type="button"
                        className="
                            ink-room__header-link
                            ink-room__header-link--danger
                        "
                        onClick={onLeave}
                    >
                        Leave Room
                    </button>
                </div>
            </div>
        </header>
    );
}