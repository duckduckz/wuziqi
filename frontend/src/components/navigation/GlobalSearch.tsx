import { useEffect, useState } from "react";
import { Search, UserRound, DoorOpen } from 'lucide-react';
import { Link } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { Modal } from '@/components/ui';
import { Avatar } from '@/components/ui';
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
            setDebouncedSearch(
                searchText.trim()
            );
        }, 300);

        return() => {
            window.clearTimeout(timeout);
        };
    },[searchText]);
    
    const hasSearch = open && debouncedSearch.length >= 2;
    const playerQueryParams = {
        q: debouncedSearch,
        page: 1,
        pageSize: 10,
    };

    const playerQuery = useQuery({
        queryKey: queryKeys.players.search(playerQueryParams),
        queryFn: ({ signal }) => playersApi.search(playerQueryParams, signal),
        enabled: hasSearch && isAuthenticated,
        staleTime: 30_000,
    });

    const roomsQuery = useQuery({
        queryKey: queryKeys.rooms.list(roomQuery),
        queryFn: ({ signal }) => roomsApi.getRooms(roomQuery, signal),
        enabled: hasSearch,
        staleTime: 30_000,
    });

    const roomMatches = (roomsQuery.data?.items ?? []).filter((room) => {
        const term = debouncedSearch.toLowerCase();

        return (
            room.name.toLowerCase().includes(term) || room.hostDisplayName.toLowerCase().includes(term)
        );
    })
    .slice(0,6)

    function closeSearch() {
        setOpen(false);
        setSearchText('');
        setDebouncedSearch('');        
    }

    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(true)}
                aria-label="Open global search"
                className="
                    inline-flex h-10 items-center
                    gap-2 rounded-xl
                    border border-cyan-400/20
                    bg-slate-900/70
                    px-3 text-sm text-slate-300
                    hover:border-cyan-400/60
                    hover:text-white
                    focus-visible:outline-2
                    focus-visible:outline-cyan-300                
                "
            >
                <Search size={19} />

                <span className="hidden xl:inline">
                    Search users or rooms...
                </span>
            </button>

            <Modal
                open={open}
                title="Search CloudBoard Arena"
                description="Find players or search the currently loaded public rooms."
                onClose={closeSearch}
            >
                <div className="space-y-6">
                    <label
                        htmlFor="global-search-input"
                        className="block text-sm font-semibold text-slate-200"
                    >
                        Search players or rooms

                    </label>

                    <input
                        id="global-search-input"
                        type="search"
                        autoComplete="off"
                        value={searchText}
                        onChange={(event) => setSearchText(event.target.value)}
                        placeholder="Enter at least 2 characters..."
                        className="
                            min-h-12 w-full rounded-xl
                            border border-cyan-400/30
                            bg-slate-950/80 px-4
                            text-white outline-none
                            focus:border-cyan-300                        
                        "
                    />

                    {searchText.trim().length < 2 ? (
                        <p className="text-sm text-slate-400">
                            Type at lease two characters to search.
                        </p>    
                    ) : (
                        <>
                            <section className="space-y-3">
                                <h3 className="flex items-center gap-2 font-semibold text-white">
                                    <UserRound size={18} />
                                    Players
                                </h3>

                                {!isAuthenticated ? (
                                    <p className="text-sm text-slate-400">
                                        <Link
                                            to="/login"
                                            onClick={closeSearch}
                                            className="text-cyan-300 underline"
                                        >
                                            Log in
                                        </Link>{' '}
                                        to search for players

                                    </p>   
                                ) : !hasSearch || playerQuery.isPending ? (
                                    <p role="status" className="text-sm text-slate-400">
                                        Searching players...
                                    </p>
                                ) : playerQuery.isError ? (
                                    <p role="alert" className="text-sm text-red-300">
                                        Player search is unavailable.
                                    </p>
                                ) : playerQuery.data.items.length === 0 ? (
                                    <p className="text-sm text-slate-400">
                                        No matching players
                                    </p>
                                ) : (
                                    <div className="space-y-2">
                                        {playerQuery.data.items.map((player) => (
                                            <Link
                                                key={player.userId}
                                                to={`/players/${player.userId}`}
                                                onClick={closeSearch}
                                                className="
                                                flex items-center gap-3
                                                rounded-xl bg-slate-800/60
                                                p-2 hover:bg-slate-700/70
                                                "                                            
                                            >
                                                <Avatar
                                                    name={player.displayName}
                                                    src={player.avatarUrl}
                                                    size="sm"                                                
                                                />

                                                <div>
                                                    <p className="text-sm font-medium text-white">
                                                        {player.displayName}
                                                    </p>
                                                </div>
                                            </Link>
                                        ))}
                                    </div>
                                )}
                            </section>

                            <section className="space-y-3 border-t border-white/10 pt-4">
                                <h3 className="flex items-center gap-2 font-semibold text-white">
                                    <DoorOpen size={18} />
                                    Public Rooms
                                </h3>

                                <p className="text-xs text-slate-400">
                                    Searches only the first 50 public rooms
                                    returned by the API. This is not a
                                    search of every room on the server.                                    
                                </p>

                                {!hasSearch || roomsQuery.isPending ? (
                                    <p role="status" className="text-sm text-slate-400">
                                        Searching loaded rooms...
                                    </p>
                                ) : roomsQuery.isError ? (
                                    <p role="alert" className="text-sm text-red-300">
                                        Unable to load rooms.
                                    </p>
                                ) : (
                                    <div className="space-y-2">
                                        {roomMatches.map((room) => (
                                            <Link
                                                key={room.roomId}
                                                to={`/rooms/${room.roomId}`}
                                                onClick={closeSearch}
                                                className="
                                                block rounded-xl
                                                bg-slate-800/60 px-3 py-2
                                                hover:bg-slate-700/70
                                                "                                            
                                            >
                                                <span className="block text-sm font-medium text-white">
                                                    {room.name}
                                                </span>

                                                <span className="text-xs text-slate-400">
                                                    Host: {room.hostDisplayName}
                                                    {' . '}
                                                    {room.playerCount}/{room.maxPlayers} players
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
