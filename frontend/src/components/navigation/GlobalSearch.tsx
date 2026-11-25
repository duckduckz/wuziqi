import {useEffect,useState} from 'react';
import {DoorOpen,Search,UserRound} from 'lucide-react';
import { Link } from 'react-router';
import { useQuery } from '@tanstack/react-query';

import {Avatar,Modal,} from '@/components/ui';

import { playersApi } from '@/lib/api/playerApi';
import { roomsApi } from '@/lib/api/roomsApi';
import { queryKeys } from '@/lib/api/queryKeys';

import { RoomVisibility } from '@/types/api';

import { useAuth } from '@/features/auth/hooks/useAuth';

const roomQuery = {
    page: 1,
    pageSize: 50,
    visibility: RoomVisibility.Public,
} as const;

export function GlobalSearch() {
    const { isAuthenticated } = useAuth();

    const [open, setOpen] = useState(false);

    const [searchText, setSearchText] = useState('');

    const [debouncedSearch, setDebouncedSearch] =
        useState('');

    useEffect(() => {
        const timeout = window.setTimeout(() => {
            setDebouncedSearch(searchText.trim());
        }, 300);

        return () => {
            window.clearTimeout(timeout);
        };
    }, [searchText]);

    const hasSearch =
        open && debouncedSearch.length >= 2;

    const playerQueryParams = {
        q: debouncedSearch,
        page: 1,
        pageSize: 10,
    };

    const playerQuery = useQuery({
        queryKey: queryKeys.players.search(
            playerQueryParams
        ),

        queryFn: ({ signal }) =>
            playersApi.search(
                playerQueryParams,
                signal
            ),

        enabled: hasSearch && isAuthenticated,

        staleTime: 30_000,
    });

    const roomsQuery = useQuery({
        queryKey: queryKeys.rooms.list(roomQuery),

        queryFn: ({ signal }) =>
            roomsApi.getRooms(
                roomQuery,
                signal
            ),

        enabled: hasSearch,

        staleTime: 30_000,
    });

    const roomMatches = (
        roomsQuery.data?.items ?? []
    )
        .filter((room) => {
            const term = debouncedSearch.toLowerCase();

            return (
                room.name.toLowerCase().includes(term) ||
                room.hostDisplayName
                    .toLowerCase()
                    .includes(term)
            );
        })
        .slice(0, 6);

    function closeSearch() {
        setOpen(false);
        setSearchText('');
        setDebouncedSearch('');
    }

    return (
        <>
            {/* Header search trigger */}
            <button
                type="button"
                onClick={() => setOpen(true)}
                aria-label="Open global search"
                className="ink-header__search"
            >
                <Search
                    size={19}
                    aria-hidden="true"
                />

                <span
                    className="
                        ink-header__search-label
                        truncate text-sm
                    "
                >
                    Search users or rooms...
                </span>
            </button>

            {/* Existing search dialog */}
            <Modal
                open={open}
                title="Search CloudBoard Arena"
                description="Find players or search the currently loaded public rooms."
                onClose={closeSearch}
            >
                <div className="space-y-6">
                    <div className="space-y-2">
                        <label
                            htmlFor="global-search-input"
                            className="
                                block text-sm font-semibold
                                text-ink-panel-text
                            "
                        >
                            Search players or rooms
                        </label>

                        <input
                            id="global-search-input"
                            type="search"
                            autoComplete="off"
                            value={searchText}
                            onChange={(event) => {
                                setSearchText(event.target.value);
                            }}
                            placeholder="Enter at least 2 characters..."
                            className="
                                ink-bare-input
                                w-full px-4 py-3 text-sm
                            "
                        />
                    </div>

                    {searchText.trim().length < 2 ? (
                        <p className="ink-search__muted text-sm">
                            Type at least two characters to search.
                        </p>
                    ) : (
                        <>
                            {/* Players */}
                            <section className="space-y-3">
                                <h3
                                    className="
                                        ink-search__title
                                        flex items-center gap-2
                                    "
                                >
                                    <UserRound
                                        size={18}
                                        aria-hidden="true"
                                    />

                                    Players
                                </h3>

                                {!isAuthenticated ? (
                                    <p
                                        className="
                                            ink-search__muted
                                            text-sm
                                        "
                                    >
                                        <Link
                                            to="/login"
                                            onClick={closeSearch}
                                            className="ink-link"
                                        >
                                            Log in
                                        </Link>{' '}
                                        to search for players
                                    </p>
                                ) : !hasSearch || playerQuery.isPending ? (
                                    <p
                                        role="status"
                                        className="
                                            ink-search__muted
                                            text-sm
                                        "
                                    >
                                        Searching players...
                                    </p>
                                ) : playerQuery.isError ? (
                                    <p
                                        role="alert"
                                        className="
                                            text-sm text-ink-red
                                        "
                                    >
                                        Player search is unavailable.
                                    </p>
                                ) : playerQuery.data.items.length === 0 ? (
                                    <p
                                        className="
                                            ink-search__muted
                                            text-sm
                                        "
                                    >
                                        No matching players
                                    </p>
                                ) : (
                                    <div className="space-y-1">
                                        {playerQuery.data.items.map(
                                            (player) => (
                                                <Link
                                                    key={player.userId}
                                                    to={`/players/${player.userId}`}
                                                    onClick={closeSearch}
                                                    className="ink-search-result"
                                                >
                                                    <Avatar
                                                        name={player.displayName}
                                                        src={player.avatarUrl}
                                                        size="sm"
                                                    />

                                                    <span
                                                        className="
                                                            min-w-0 truncate
                                                            text-sm font-medium
                                                        "
                                                    >
                                                        {player.displayName}
                                                    </span>
                                                </Link>
                                            )
                                        )}
                                    </div>
                                )}
                            </section>

                            {/* Public Rooms */}
                            <section
                                className="
                                    ink-search__section
                                    space-y-3
                                "
                            >
                                <h3
                                    className="
                                        ink-search__title
                                        flex items-center gap-2
                                    "
                                >
                                    <DoorOpen
                                        size={18}
                                        aria-hidden="true"
                                    />

                                    Public Rooms
                                </h3>

                                <p
                                    className="
                                        ink-search__muted
                                        text-xs
                                    "
                                >
                                    Searches only the first 50 public
                                    rooms returned by the API.
                                    This is not a search of every
                                    room on the server.
                                </p>

                                {!hasSearch || roomsQuery.isPending ? (
                                    <p
                                        role="status"
                                        className="
                                            ink-search__muted
                                            text-sm
                                        "
                                    >
                                        Searching loaded rooms...
                                    </p>
                                ) : roomsQuery.isError ? (
                                    <p
                                        role="alert"
                                        className="
                                            text-sm text-ink-red
                                        "
                                    >
                                        Unable to load rooms.
                                    </p>
                                ) : (
                                    <div className="space-y-1">
                                        {roomMatches.map((room) => (
                                            <Link
                                                key={room.roomId}
                                                to={`/rooms/${room.roomId}`}
                                                onClick={closeSearch}
                                                className="
                                                    ink-search-result
                                                    block
                                                "
                                            >
                                                <span
                                                    className="
                                                        block text-sm
                                                        font-medium
                                                    "
                                                >
                                                    {room.name}
                                                </span>

                                                <span
                                                    className="
                                                        ink-search__muted
                                                        block text-xs
                                                    "
                                                >
                                                    Host: {room.hostDisplayName}
                                                    {' · '}
                                                    {room.playerCount}/
                                                    {room.maxPlayers} players
                                                </span>
                                            </Link>
                                        ))}
                                    </div>
                                )}
                            </section>
                        </>
                    )}
                </div>
            </Modal>
        </>
    );
}
