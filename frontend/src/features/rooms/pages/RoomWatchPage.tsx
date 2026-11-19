import { useEffect } from 'react';

import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Eye, Radio } from 'lucide-react';
import {Link,useNavigate,useParams} from 'react-router';

import {ErrorState,Panel,Spinner} from '@/components/ui';

import {RoomStatus,RoomVisibility} from '@/types/api';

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
                throw new Error('Room ID is required.');
            }

            return roomsApi.getRoom(roomId, signal);
        },

        enabled: Boolean(roomId),

        staleTime: 1_000,

        // waiting room observers do not join the player-only RoomHub group.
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

    // The room becomes Playing only after a new Game is created.
    // Then enter the existing live spectator page.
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
            { replace: true }
        );
    }, [
        canSpectate,
        room,
        navigate,
    ]);

    if (!roomId) {
        return (
            <ErrorState
                title="Invalid room"
                message="The room ID is missing."
            />
        );
    }

    if (roomQuery.isPending) {
        return (
            <div className="flex min-h-96 items-center justify-center">
                <Spinner
                    size="lg"
                    label="Loading room spectator view"
                />
            </div>
        );
    }

    if (roomQuery.isError || !room) {
        return (
            <div className="space-y-4">
                <ErrorState
                    title="Unable to watch room"
                    message={
                        roomQuery.error
                            ? toApiError(roomQuery.error).message
                            : 'Room not found.'
                    }
                    onRetry={() => {
                        void roomQuery.refetch();
                    }}
                />

                <Link
                    to="/lobby"
                    className="text-sm text-cyan-300 hover:underline"
                >
                    Return to Lobby
                </Link>
            </div>
        );
    }

    if (!canSpectate) {
        return (
            <div className="space-y-4">
                <ErrorState
                    title="Spectator access unavailable"
                    message="This room does not allow public spectators."
                />

                <Link
                    to="/lobby"
                    className="text-sm text-cyan-300 hover:underline"
                >
                    Return to Lobby
                </Link>
            </div>
        );
    }

    if (room.status === RoomStatus.Closed) {
        return (
            <div className="space-y-4">
                <Panel title="Room Closed">
                    <p className="text-sm text-slate-300">
                        This room is no longer available to watch.
                    </p>
                </Panel>

                <Link
                    to="/lobby"
                    className="text-sm text-cyan-300 hover:underline"
                >
                    Return to Lobby
                </Link>
            </div>
        );
    }

    if (room.status === RoomStatus.Playing) {
        return (
            <div className="flex min-h-96 items-center justify-center">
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
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <Link
                    to="/lobby"
                    className="
                        inline-flex items-center gap-2
                        text-sm text-cyan-200
                        hover:text-white
                    "
                >
                    <ArrowLeft size={16} />
                    Back to Lobby
                </Link>

                <span
                    className="
                        inline-flex items-center gap-2
                        rounded-full border border-cyan-400/50
                        bg-[#09284b]/80 px-4 py-2
                        text-sm font-semibold text-cyan-200
                    "
                >
                    <Eye size={16} />
                    Room Observer
                </span>
            </div>

            <Panel tone="glow">
                <div className="space-y-3 text-center">
                    <h1 className="text-2xl font-bold text-white">
                        {room.name}
                    </h1>

                    <p className="flex items-center justify-center gap-2 text-sm text-cyan-200">
                        <Radio size={16} />
                        {isBetweenMatches
                            ? 'Waiting for the next match'
                            : 'Waiting for the match to start'}
                    </p>

                    <p className="text-sm text-slate-300">
                        You are observing this room without
                        occupying a player slot.
                    </p>

                    <p className="text-xs text-slate-400">
                        When the host starts a match, this page
                        will automatically open the live
                        spectator view.
                    </p>
                </div>
            </Panel>

            <div
                className="
                    grid items-start gap-6
                    xl:grid-cols-[minmax(0,1fr)_320px]
                "
            >
                <div className="min-w-0 space-y-5">
                    <RoomPlayers room={room} />

                    {isBetweenMatches && room.gameId ? (
                        <PostGamePanel gameId={room.gameId} />
                    ) : (
                        <RoomWaitingBoard />
                    )}
                </div>

                <aside className="min-w-0 space-y-4">
                    <RoomInfoPanel room={room} />

                    <Panel title="Spectator Information">
                        <div className="space-y-3">
                            <p className="text-sm text-slate-300">
                                The player slots are reserved
                                for the host and their opponent.
                            </p>

                            <p className="text-sm text-slate-300">
                                You cannot start the game,
                                place stones, resign or send
                                draw offers.
                            </p>

                            <p className="text-xs text-slate-400">
                                Live spectator counting begins
                                when the game starts.
                            </p>

                            <Link
                                to="/lobby"
                                className="
                                    inline-flex min-h-10 w-full
                                    items-center justify-center
                                    rounded-lg border
                                    border-cyan-400/40
                                    px-4 text-sm font-semibold
                                    text-cyan-200
                                    hover:bg-cyan-400/10
                                "
                            >
                                Stop Watching
                            </Link>
                        </div>
                    </Panel>
                </aside>
            </div>
        </div>
    );
}