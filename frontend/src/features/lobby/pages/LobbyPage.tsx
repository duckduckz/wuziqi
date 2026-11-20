import { useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { Button, ErrorState, Panel } from '@/components/ui';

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

import '../styles/ink-lobby.css';

const PAGE_SIZE = 12;

export function LobbyPage() {
    const queryClient = useQueryClient();
    const { user } = useAuth();

    const [page, setPage] = useState(1);

    const [status, setStatus] =
        useState<RoomStatus | undefined>(undefined);

    const [visibility, setVisibility] =
        useState<RoomVisibility | undefined>(undefined);

    const [searchText, setSearchText] = useState('');

    const [createOpen, setCreateOpen] = useState(false);

    const [selectedRoom, setSelectedRoom] =
        useState<RoomListItem | null>(null);

    const roomFilters: RoomListQuery = {
        page,
        pageSize: PAGE_SIZE,
        status,
        visibility,
    };

    const roomsQuery = useLobbyRooms(roomFilters);

    const currentRoom = useCurrentRoom();

    const hasActiveRoom =
        currentRoom.profile?.isInRoom ?? false;

    const canEnterNewRoom =
        currentRoom.profileQuery.isSuccess &&
        !hasActiveRoom;

    /*
     * Existing leave-room behavior.
     * Keep query invalidation after a successful leave.
     */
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

    /*
     * Existing client-side search:
     * filter only the current loaded page.
     */
    const visibleRooms = useMemo(() => {
        const term = searchText.trim().toLowerCase();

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

    /*
     * Existing server-side pagination.
     */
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
    ): void {
        setStatus(next);
        setPage(1);
    }

    function handleVisibilityChange(
        next: RoomVisibility | undefined
    ): void {
        setVisibility(next);
        setPage(1);
    }

    function openJoinDialog(
        room: RoomListItem
    ): void {
        if (!canEnterNewRoom) {
            return;
        }

        setSelectedRoom(room);
    }

    return (
        <div
            className="ink-ui ink-lobby space-y-6"
            data-ink-theme="light"
        >
            {/* ======================================
                Page Heading
               ====================================== */}

            <header className="space-y-2">
                <div
                    className="
                        flex flex-wrap items-center
                        gap-4
                    "
                >
                    <h1 className="ink-lobby__heading">
                        Game Lobby
                    </h1>

                    <span
                        className="
                            ink-lobby__online-badge
                            px-2 py-1 text-sm
                        "
                    >
                        Online Gomoku
                    </span>
                </div>

                <p className="ink-lobby__subtitle">
                    Create a room, join another player,
                    or chat with the community.
                </p>
            </header>

            {/* ======================================
                Artistic Action Banners
                and Current Room
               ====================================== */}

            <LobbyActions
                hasActiveRoom={!canEnterNewRoom}
                onCreateRoom={() => {
                    setCreateOpen(true);
                }}
                currentRoomCard={
                    currentRoom.roomId ? (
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
                    ) : null
                }
            />

            {/* Current player activity errors */}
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

            {/* Current room loading errors */}
            {currentRoom.roomId &&
                currentRoom.roomQuery.isError && (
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

            {/* ======================================
                Game Rooms and Players
               ====================================== */}

            <div className="ink-lobby__layout">
                <section
                    id="lobby-rooms"
                    className="min-w-0 scroll-mt-28"
                    aria-label="Game Rooms"
                >
                    <Panel
                        title="Game Rooms"
                        tone="strong"
                        className="
                            ink-lobby__panel
                            flex min-h-[520px] flex-col
                        "
                        action={
                            <button
                                type="button"
                                className="ink-lobby__text-action"
                                disabled={roomsQuery.isFetching}
                                onClick={() => {
                                    void roomsQuery.refetch();
                                }}
                            >
                                <RefreshCw
                                    size={16}
                                    aria-hidden="true"
                                />

                                Refresh
                            </button>
                        }
                    >
                        <div className="flex flex-1 flex-col gap-5">
                            {/* Search and server filters */}
                            <div
                                className="
                                    flex flex-wrap items-center
                                    gap-3
                                "
                            >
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

                            {/* Loading */}
                            {roomsQuery.isPending ? (
                                <div
                                    role="status"
                                    className="
                                        flex min-h-56 flex-1
                                        items-center justify-center
                                        text-sm text-ink-panel-muted
                                    "
                                >
                                    Loading rooms...
                                </div>
                            ) : roomsQuery.isError ? (
                                /* Error */
                                <div
                                    className="
                                        flex flex-1 items-center
                                        justify-center
                                    "
                                >
                                    <ErrorState
                                        title="Unable to load rooms"
                                        message={toApiError(
                                            roomsQuery.error
                                        ).message}
                                        onRetry={() => {
                                            void roomsQuery.refetch();
                                        }}
                                    />
                                </div>
                            ) : isPageOutOfRange ? (
                                /* Out-of-range page */
                                <div
                                    className="
                                        flex flex-1 flex-col
                                        items-center justify-center
                                        gap-4 py-10 text-center
                                    "
                                >
                                    <p className="text-sm text-ink-panel-muted">
                                        This page is no longer available.
                                        Some rooms may have been closed.
                                    </p>

                                    <Button
                                        variant="outline"
                                        onClick={() => {
                                            setPage(totalPages);
                                        }}
                                    >
                                        Go to Last Available Page
                                    </Button>
                                </div>
                            ) : (
                                <>
                                    {/* Room table or empty state */}
                                    <div
                                        className={
                                            visibleRooms.length === 0
                                                ? 'flex min-h-56 flex-1 items-center justify-center'
                                                : 'flex-1'
                                        }
                                    >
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
                                    </div>

                                    {/* Server pagination */}
                                    <div
                                        className="
                                            flex flex-wrap items-center
                                            justify-between gap-3
                                            border-t border-ink-panel-border
                                            pt-4
                                        "
                                    >
                                        <span
                                            className="
                                                text-xs
                                                text-ink-panel-muted
                                            "
                                        >
                                            {roomsQuery.data?.totalCount ?? 0}
                                            {' '}rooms found
                                        </span>

                                        <div
                                            className="
                                                flex items-center
                                                gap-3
                                            "
                                        >
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                disabled={
                                                    page <= 1 ||
                                                    roomsQuery.isFetching ||
                                                    roomsQuery.isPlaceholderData
                                                }
                                                onClick={() => {
                                                    setPage((current) =>
                                                        Math.max(
                                                            1,
                                                            current - 1
                                                        )
                                                    );
                                                }}
                                            >
                                                Previous
                                            </Button>

                                            <span
                                                className="
                                                    whitespace-nowrap
                                                    text-xs
                                                    text-ink-panel-text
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
                                                onClick={() => {
                                                    setPage((current) =>
                                                        current + 1
                                                    );
                                                }}
                                            >
                                                Next
                                            </Button>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </Panel>
                </section>

                {/* Players / Friends / Lobby Chat */}
                <aside className="min-w-0">
                    <PlayersPanel />
                </aside>
            </div>

            {/* ======================================
                Existing Dialogs
               ====================================== */}

            <CreateRoomDialog
                open={createOpen}
                onClose={() => {
                    setCreateOpen(false);
                }}
            />

            <JoinRoomDialog
                room={selectedRoom}
                onClose={() => {
                    setSelectedRoom(null);
                }}
            />
        </div>
    );
}
