import { useMemo, useState } from 'react';

import { RefreshCw } from 'lucide-react';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import {
    Badge,
    Button,
    ErrorState,
    Panel,
} from '@/components/ui';

import {
    RoomStatus,
    RoomVisibility,
    type RoomListItem,
    type RoomListQuery,
} from '@/types/api';

import { useAuth } from '@/features/auth/hooks/useAuth';
import { queryKeys } from '@/lib/api/queryKeys';
import { toApiError } from '@/lib/api/apiError';

import { lobbyApi } from '../api/lobbyApi';

import { useLobbyRooms } from '../hooks/useLobbyRooms';
import { useCurrentRoom } from '../hooks/useCurrentRoom';

import { LobbyActions } from '../components/LobbyActions';
import { CurrentRoomCard } from '../components/CurrentRoomCard';
import { RoomFilters } from '../components/RoomFilters';
import { RoomSearch } from '../components/RoomSearch';
import { RoomGrid } from '../components/RoomGrid';
import { CreateRoomDialog } from '../components/CreateRoomDialog';
import { JoinRoomDialog } from '../components/JoinRoomDialog';
import { PlayersPanel } from '../components/PlayersPanel';

const PAGE_SIZE = 12;

export function LobbyPage() {
    const queryClient = useQueryClient();
    const { user } = useAuth();

    const [page, setPage] = useState(1);

    const [status, setStatus] = useState<RoomStatus | undefined>(undefined);

    const [visibility, setVisibility] = useState<RoomVisibility | undefined>(undefined);

    const [searchText, setSearchText] = useState('');

    const [createOpen, setCreateOpen] = useState(false);
    const [selectedRoom, setSelectedRoom] = useState<RoomListItem | null>(null);

    const roomFilters: RoomListQuery = {
        page,
        pageSize: PAGE_SIZE,
        status,
        visibility,
    };

    const roomsQuery = useLobbyRooms(roomFilters);

    const currentRoom = useCurrentRoom();

    const hasActiveRoom = currentRoom.profile?.isInRoom ?? false;

    // no create/join before the current user join game room successfully.
    const canEnterNewRoom = currentRoom.profileQuery.isSuccess && !hasActiveRoom;

    const leaveRoom = useMutation({
        mutationFn: (roomId: string) =>
            lobbyApi.leaveRoom(roomId),

        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: queryKeys.rooms.all,
                }),

                user
                    ? queryClient.invalidateQueries({
                        queryKey: queryKeys.players.profile(
                            user.id
                        ),
                    })
                    : Promise.resolve(),
            ]);
        },
    });


    // load server paginated result page.
    const visibleRooms = useMemo(() => {
        const term = searchText
            .trim()
            .toLowerCase();

        const rooms = roomsQuery.data?.items ?? [];

        if (!term) {
            return rooms;
        }

        return rooms.filter((room) =>
            room.name.toLowerCase().includes(term) ||
            room.hostDisplayName
                .toLowerCase()
                .includes(term) ||
            room.hostUserName
                .toLowerCase()
                .includes(term)
        );
    }, [roomsQuery.data, searchText]);

    const totalPages = Math.max(
        1,
        roomsQuery.data?.totalPages ?? 1
    );

    const isPageOutOfRange =
        roomsQuery.isSuccess &&
        !roomsQuery.isPlaceholderData &&
        page > totalPages;

        function handleStatusChange(
            next: RoomStatus | undefined
        ) {
            setStatus(next);
            setPage(1);
        }

    function handleVisibilityChange(
        next: RoomVisibility | undefined
    ) {
        setVisibility(next);
        setPage(1);
    }

    function openJoinDialog(room: RoomListItem) {
        if (!canEnterNewRoom) {
            return;
        }

        setSelectedRoom(room);
    }

    return (
        <div className="space-y-6">
            <header className="space-y-2">
                <div className="flex flex-wrap items-center gap-3">
                    <h1
                        className="
                            text-3xl font-bold tracking-tight
                            text-white sm:text-4xl
                        "
                    >
                        Game Lobby
                    </h1>

                    <Badge tone="info">
                        Online Gomoku
                    </Badge>
                </div>

                <p className="text-slate-300">
                    Create a room, join another player,
                    or chat with the community.
                </p>
            </header>

            <LobbyActions
                hasActiveRoom={!canEnterNewRoom}
                onCreateRoom={() => setCreateOpen(true)}
            />

            {currentRoom.profileQuery.isError && (
                <ErrorState
                    title="Unable to load your activity"
                    message={toApiError(
                        currentRoom.profileQuery.error
                    ).message}
                    onRetry={() => {
                        void currentRoom.profileQuery.refetch();
                    }}
                />
            )}

            {currentRoom.roomId && (
                <>
                    {currentRoom.roomQuery.isError && (
                        <ErrorState
                            title="Unable to load current room"
                            message={toApiError(
                                currentRoom.roomQuery.error
                            ).message}
                            onRetry={() => {
                                void currentRoom.roomQuery.refetch();
                            }}
                        />
                    )}

                    <CurrentRoomCard
                        room={currentRoom.room}
                        roomId={currentRoom.roomId}
                        isPlaying={
                            currentRoom.profile?.isPlaying ?? false
                        }
                        isLeaving={leaveRoom.isPending}
                        onLeave={(roomId) =>
                            leaveRoom.mutateAsync(roomId)
                        }
                    />
                </>
            )}

            <div
                className="
                    grid items-start gap-5
                    xl:grid-cols-[minmax(0,1fr)_360px]
                "
            >
                <div
                    id="lobby-rooms"
                    className="min-w-0 scroll-mt-28"
                >
                    <Panel
                        title="Game Rooms"
                        tone="strong"
                        action={
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={roomsQuery.isFetching}
                                onClick={() => {
                                    void roomsQuery.refetch();
                                }}
                            >
                                <RefreshCw size={16} />
                                Refresh
                            </Button>
                        }
                    >
                        <div className="space-y-5">
                            <div className="flex flex-wrap gap-3">
                                <RoomSearch
                                    value={searchText}
                                    onChange={setSearchText}
                                />

                                <RoomFilters
                                    status={status}
                                    visibility={visibility}
                                    onStatusChange={
                                        handleStatusChange
                                    }
                                    onVisibilityChange={
                                        handleVisibilityChange
                                    }
                                />
                            </div>

                            <p className="text-xs text-slate-400">
                                Search filters only the rooms
                                loaded on the current page.
                                Status and visibility filters
                                are applied by the server.
                            </p>

                            {roomsQuery.isPending ? (
                                <p
                                    role="status"
                                    className="py-10 text-center text-sm text-slate-300"
                                >
                                    Loading rooms...
                                </p>
                            ) : roomsQuery.isError ? (
                                <ErrorState
                                    title="Unable to load rooms"
                                    message={toApiError(
                                        roomsQuery.error
                                    ).message}
                                    onRetry={() => {
                                        void roomsQuery.refetch();
                                    }}
                                />
                            ) : isPageOutOfRange ? (
                                <div className="space-y-4 py-10 text-center">
                                    <p className="text-sm text-slate-300">
                                        This page is no longer available.
                                        Some rooms may have been closed.
                                    </p>

                                    <Button variant="outline" onClick={() => setPage(totalPages)}>
                                        Go to Last Available Page

                                    </Button>
                                </div> 
                            ) : (
                                <>
                                    <RoomGrid
                                        rooms={visibleRooms}
                                        currentRoomId={
                                            currentRoom.roomId
                                        }
                                        hasActiveRoom={
                                            !canEnterNewRoom
                                        }
                                        joiningRoomId={
                                            selectedRoom?.roomId
                                        }
                                        searchText={searchText}
                                        onJoin={openJoinDialog}
                                    />

                                    <div
                                        className="
                                            flex flex-wrap items-center
                                            justify-between gap-3
                                            border-t border-white/10 pt-4
                                        "
                                    >
                                        <span className="text-xs text-slate-300">
                                            {roomsQuery.data?.totalCount ?? 0}
                                            {' '}rooms found
                                        </span>

                                        <div className="flex items-center gap-3">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                disabled={
                                                    page <= 1 ||
                                                    roomsQuery.isFetching ||
                                                    roomsQuery.isPlaceholderData
                                                }
                                                onClick={() =>
                                                    setPage((current) =>
                                                        Math.max(
                                                            1,
                                                            current - 1
                                                        )
                                                    )
                                                }
                                            >
                                                Previous
                                            </Button>

                                            <span
                                                className="
                                                    text-xs text-slate-300
                                                "
                                            >
                                                {page} / {totalPages}
                                            </span>

                                            <Button
                                                variant="outline"
                                                size="sm"
                                                disabled={
                                                    page >= totalPages ||
                                                    roomsQuery.isFetching ||
                                                    roomsQuery.isPlaceholderData
                                                }
                                                onClick={() =>
                                                    setPage((current) =>
                                                        current + 1
                                                    )
                                                }
                                            >
                                                Next
                                            </Button>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </Panel>
                </div>

                <aside className="min-w-0">
                    <PlayersPanel />
                </aside>
            </div>

            <CreateRoomDialog
                open={createOpen}
                onClose={() => setCreateOpen(false)}
            />

            <JoinRoomDialog
                room={selectedRoom}
                onClose={() => setSelectedRoom(null)}
            />
        </div>
    );
}
