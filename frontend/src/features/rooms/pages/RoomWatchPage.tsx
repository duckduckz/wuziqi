import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Eye, Radio } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router';

import { ErrorState, Spinner } from '@/components/ui';
import { RoomStatus, RoomVisibility } from '@/types/api';
import { roomsApi } from '@/lib/api/roomsApi';
import { queryKeys } from '@/lib/api/queryKeys';
import { toApiError } from '@/lib/api/apiError';

import { RoomPlayers } from '../components/RoomPlayers';
import { RoomInfoPanel } from '../components/RoomInfoPanel';
import { RoomWaitingBoard } from '../components/RoomWaitingBoard';
import { PostGamePanel } from '../components/PostGamePanel';

export function RoomWatchPage() {
    const { roomId } = useParams<'roomId'>();
    const navigate = useNavigate();

    const roomQuery = useQuery({
        queryKey: queryKeys.rooms.detail(
            roomId ?? 'missing'
        ),

        queryFn: ({ signal }) => {
            if (!roomId) {
                throw new Error(
                    'Room ID is required.'
                );
            }

            return roomsApi.getRoom(
                roomId,
                signal
            );
        },

        enabled: Boolean(roomId),

        staleTime: 1_000,


         // observers still use polling.
        refetchInterval: (query) => {
            const room = query.state.data;

            if (
                room?.status === RoomStatus.Closed ||
                (
                    room?.status === RoomStatus.Playing &&
                    Boolean(room.gameId)
                )
            ) {
                return false;
            }

            return 2_500;
        },

        refetchOnWindowFocus: 'always',
        refetchIntervalInBackground: true,
        retry: 1,
    });

    const room = roomQuery.data;

    const canSpectate = Boolean(
        room &&
        room.visibility === RoomVisibility.Public &&
        room.allowSpectators
    );

    useEffect(() => {
        if (
            !canSpectate ||
            room?.status !== RoomStatus.Playing ||
            !room.gameId
        ) {
            return;
        }

        navigate(
            `/games/${room.gameId}?spectate=1`,
            {
                replace: true,
            }
        );
    }, [
        canSpectate,
        room,
        navigate,
    ]);

    if (!roomId) {
        return (
            <div className="ink-ui ink-room">
                <ErrorState
                    title="Invalid room"
                    message="The room ID is missing."
                />
            </div>
        );
    }

    if (roomQuery.isPending) {
        return (
            <div className="ink-ui ink-room ink-room__loading">
                <Spinner
                    size="lg"
                    label="Loading room spectator view"
                />
            </div>
        );
    }

    if (roomQuery.isError || !room) {
        return (
            <div className="ink-ui ink-room space-y-4">
                <ErrorState
                    title="Unable to watch room"
                    message={
                        roomQuery.error
                            ? toApiError(
                                roomQuery.error
                            ).message
                            : 'Room not found.'
                    }
                    onRetry={() => {
                        void roomQuery.refetch();
                    }}
                />

                <Link
                    to="/lobby"
                    className="ink-room__text-link"
                >
                    Return to Lobby
                </Link>
            </div>
        );
    }

    if (!canSpectate) {
        return (
            <div className="ink-ui ink-room space-y-4">
                <ErrorState
                    title="Spectator access unavailable"
                    message="This room does not allow public spectators."
                />

                <Link
                    to="/lobby"
                    className="ink-room__text-link"
                >
                    Return to Lobby
                </Link>
            </div>
        );
    }

    if (room.status === RoomStatus.Closed) {
        return (
            <div className="ink-ui ink-room space-y-4">
                <ErrorState
                    title="Room Closed"
                    message="This room is no longer available to watch."
                />

                <Link
                    to="/lobby"
                    className="ink-room__text-link"
                >
                    Return to Lobby
                </Link>
            </div>
        );
    }

    if (room.status === RoomStatus.Playing) {
        return (
            <div className="ink-ui ink-room ink-room__loading">
                <Spinner
                    size="lg"
                    label="Opening the live game"
                />
            </div>
        );
    }

    const isBetweenMatches =
        room.status === RoomStatus.Finished;

    return (
        <div
            className="ink-ui ink-room"
            data-ink-theme="light"
        >
            <header className="ink-room__header">
                <div className="ink-room__watch-topline">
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

                    <span className="ink-room__observer-label">
                        <Eye
                            size={16}
                            aria-hidden="true"
                        />

                        Room Observer
                    </span>
                </div>

                <h1 className="ink-room__title">
                    {room.name}
                </h1>

                <p className="ink-room__muted">
                    <Radio
                        size={15}
                        aria-hidden="true"
                    />

                    {isBetweenMatches
                        ? 'Waiting for the next match'
                        : 'Waiting for the match to start'}
                </p>
            </header>

            <div className="ink-room__layout">
                <section
                    className="ink-room__game-area"
                    aria-label="Observed room board"
                >
                    <RoomPlayers room={room} />

                    {isBetweenMatches && room.gameId ? (
                        <PostGamePanel
                            gameId={room.gameId}
                        />
                    ) : (
                        <RoomWaitingBoard />
                    )}
                </section>

                <aside
                    className="ink-room__sidebar"
                    aria-label="Spectator information"
                >
                    <RoomInfoPanel room={room} />

                    <section className="ink-room__section">
                        <h2 className="ink-room__section-heading">
                            Spectator Information
                        </h2>

                        <p className="ink-room__muted">
                            You are observing without
                            occupying a player slot.
                        </p>

                        <p className="ink-room__muted">
                            You cannot start the game,
                            place stones, resign or
                            send draw offers.
                        </p>

                        <p className="ink-room__muted">
                            When the host starts a match,
                            this page will automatically
                            open the live spectator view.
                        </p>

                        <p className="ink-room__muted">
                            Live spectator counting begins
                            when the game starts.
                        </p>

                        <Link
                            to="/lobby"
                            className="ink-room__text-link"
                        >
                            Stop Watching
                        </Link>
                    </section>
                </aside>
            </div>
        </div>
    );
}
