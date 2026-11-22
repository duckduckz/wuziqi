import { useState } from 'react';

import { Search, UsersRound } from 'lucide-react';

import { PresenceStatus,type Friend } from '@/types/api';

import { Button, EmptyState } from '@/components/ui';

import { useFriendPresence } from '../hooks/useFriendPresence';
import { FriendCard } from './FriendCard';

const PAGE_SIZE = 8;

type StatusFilter =
    | 'all'
    | 'online'
    | 'offline'
    | 'lobby'
    | 'room'
    | 'game';

interface FriendsListProps {
    friends: Friend[];
}

export function FriendsList({
    friends,
}: FriendsListProps) {
    const [search, setSearch] =
        useState('');

    const [filter, setFilter] =
        useState<StatusFilter>('all');

    const [page, setPage] =
        useState(1);

    const presenceQuery =
        useFriendPresence();

    const presence = presenceQuery.data;

    const filteredFriends = friends.filter(
        (friend) => {
            const status =
                presence?.[friend.userId]?.status ??
                friend.presenceStatus;

            const term =
                search.trim().toLowerCase();

            const matchesSearch =
                friend.displayName
                    .toLowerCase()
                    .includes(term) ||
                friend.username
                    .toLowerCase()
                    .includes(term);

            let matchesStatus = true;

            switch (filter) {
                case 'online':
                    matchesStatus =
                        status !== PresenceStatus.Offline;
                    break;

                case 'offline':
                    matchesStatus =
                        status === PresenceStatus.Offline;
                    break;

                case 'lobby':
                    matchesStatus =
                        status === PresenceStatus.InLobby;
                    break;

                case 'room':
                    matchesStatus =
                        status === PresenceStatus.InRoom;
                    break;

                case 'game':
                    matchesStatus =
                        status === PresenceStatus.Playing;
                    break;
            }

            return matchesSearch && matchesStatus;
        }
    );

    const totalPages = Math.max(
        1,
        Math.ceil(
            filteredFriends.length / PAGE_SIZE
        )
    );

    const currentPage =
        Math.min(page, totalPages);

    const start =
        (currentPage - 1) * PAGE_SIZE;

    const visibleFriends =
        filteredFriends.slice(
            start,
            start + PAGE_SIZE
        );

    return (
        <div className="ink-social__friends-list">
            {/* Search and status filter */}
            <div className="ink-social__filters">
                <div className="ink-social__search-wrap">
                    <Search
                        size={18}
                        className="ink-social__search-icon"
                        aria-hidden="true"
                    />

                    <input
                        type="search"
                        aria-label="Search friends"
                        value={search}
                        onChange={(event) => {
                            setSearch(event.target.value);
                            setPage(1);
                        }}
                        placeholder="Search friends..."
                        className="ink-social__search"
                    />
                </div>

                <select
                    aria-label="Filter friend status"
                    value={filter}
                    onChange={(event) => {
                        setFilter(
                            event.target.value as StatusFilter
                        );

                        setPage(1);
                    }}
                    className="ink-social__select"
                >
                    <option value="all">
                        All Statuses
                    </option>

                    <option value="online">
                        Online
                    </option>

                    <option value="offline">
                        Offline
                    </option>

                    <option value="lobby">
                        In Lobby
                    </option>

                    <option value="room">
                        In Room
                    </option>

                    <option value="game">
                        In Game
                    </option>
                </select>
            </div>

            {/* Actual friends */}
            {friends.length === 0 ? (
                <EmptyState
                    title="No friends yet"
                    description="Search for players and send your first friend request."
                />
            ) : filteredFriends.length === 0 ? (
                <p className="ink-social__empty">
                    No friends match your search
                    and status filters.
                </p>
            ) : (
                <ul className="ink-social__list">
                    {visibleFriends.map((friend) => {
                        const snapshot =
                            presence?.[friend.userId];

                        return (
                            <FriendCard
                                key={friend.userId}
                                friend={friend}
                                presenceStatus={
                                    snapshot?.status ??
                                    friend.presenceStatus
                                }
                                lastSeenAt={
                                    snapshot?.lastSeenAt ??
                                    friend.lastSeenAt
                                }
                            />
                        );
                    })}
                </ul>
            )}

            {/* Pagination */}
            {filteredFriends.length > 0 && (
                <div className="ink-social__pagination">
                    <span className="ink-social__muted">
                        Showing {start + 1}–
                        {Math.min(
                            start + PAGE_SIZE,
                            filteredFriends.length
                        )}
                        {' '}of {filteredFriends.length}
                        {' '}friends
                    </span>

                    <div className="ink-social__pagination-actions">
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={currentPage <= 1}
                            onClick={() => {
                                setPage(currentPage - 1);
                            }}
                        >
                            Previous
                        </Button>

                        <span className="ink-social__page-number">
                            {currentPage}/{totalPages}
                        </span>

                        <Button
                            variant="outline"
                            size="sm"
                            disabled={
                                currentPage >= totalPages
                            }
                            onClick={() => {
                                setPage(currentPage + 1);
                            }}
                        >
                            Next
                        </Button>
                    </div>
                </div>
            )}

            <p className="ink-social__presence-note">
                <UsersRound
                    size={14}
                    aria-hidden="true"
                />

                Presence updates automatically
                while connected.
            </p>
        </div>
    );
}