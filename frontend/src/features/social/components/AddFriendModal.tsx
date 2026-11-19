import { useEffect, useState } from 'react';

import { useQuery } from '@tanstack/react-query';

import { Link } from 'react-router';

import { Search, UserRoundPlus } from 'lucide-react';

import { FriendRequestStatus } from '@/types/api';

import { Avatar, Button, Modal } from '@/components/ui';

import { playersApi } from '@/lib/api/playerApi';
import { queryKeys } from '@/lib/api/queryKeys';
import { toApiError } from '@/lib/api/apiError';

import { useFriends } from '../hooks/useFriends';

import {
    useReceivedFriendRequests,
    useSentFriendRequests,
    useBlockedUsers,
} from '../hooks/useFriendRequests';

import { useSendFriendRequest } from '../hooks/useSendFriendRequest';

interface AddFriendModalProps {
    open: boolean;
    onClose: () => void;
}

const PAGE_SIZE = 8;

export function AddFriendModal({
    open,
    onClose,
}: AddFriendModalProps) {
    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] =
        useState('');
    const [page, setPage] = useState(1);

    const friendsQuery = useFriends();
    const receivedQuery = useReceivedFriendRequests();
    const sentQuery = useSentFriendRequests();
    const blockedQuery = useBlockedUsers();

    const sendRequest = useSendFriendRequest();

    useEffect(() => {
        if (!open) {
            return;
        }

        const timer = window.setTimeout(() => {
            setDebouncedSearch(search.trim());
        }, 300);

        return () => {
            window.clearTimeout(timer);
        };
    }, [open, search]);

    const term = search.trim();

    const searchIsValid =
        debouncedSearch.length >= 2 &&
        debouncedSearch.length <= 50;

    const searchQuery = useQuery({
        queryKey: queryKeys.players.search({
            q: debouncedSearch,
            page,
            pageSize: PAGE_SIZE,
        }),

        queryFn: ({ signal }) =>
            playersApi.search(
                {
                    q: debouncedSearch,
                    page,
                    pageSize: PAGE_SIZE,
                },
                signal
            ),

        enabled: open && searchIsValid,
        staleTime: 10_000,
        retry: false,
    });

    const friends = friendsQuery.data ?? [];
    const sentRequests = sentQuery.data ?? [];
    const receivedRequests = receivedQuery.data ?? [];
    const blockedUsers = blockedQuery.data ?? [];

    const isDebouncing =
        term !== debouncedSearch;

    const results =
        searchQuery.data?.items ?? [];

    const totalPages = Math.max(
        1,
        searchQuery.data?.totalPages ?? 1
    );

    return (
        <Modal
            open={open}
            title="Add Friend"
            description="Search for a player by username or display name."
            onClose={onClose}
            size="wide"
        >
            <div className="space-y-5">
                <div className="relative">
                    <Search
                        size={18}
                        className="
                            absolute left-3 top-1/2
                            -translate-y-1/2
                            text-slate-400
                        "
                    />

                    <input
                        type="search"
                        aria-label="Search players"
                        value={search}
                        onChange={(event) => {
                            setSearch(event.target.value);
                            setPage(1);
                        }}
                        placeholder="Enter at least 2 characters..."
                        maxLength={50}
                        autoFocus
                        className="
                            min-h-11 w-full rounded-xl
                            border border-cyan-400/40
                            bg-[#0d2345] pl-10 pr-3
                            text-sm text-white
                            outline-none
                            focus:border-cyan-300
                        "
                    />
                </div>

                {term.length < 2 ? (
                    <p className="py-5 text-center text-sm text-slate-400">
                        Enter at least 2 characters to search.
                    </p>
                ) : isDebouncing || searchQuery.isPending ? (
                    <p
                        role="status"
                        className="py-5 text-center text-sm text-slate-300"
                    >
                        Searching players...
                    </p>
                ) : searchQuery.isError ? (
                    <div role="alert" className="space-y-3">
                        <p className="text-sm text-rose-300">
                            {toApiError(searchQuery.error).message}
                        </p>

                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                                void searchQuery.refetch();
                            }}
                        >
                            Retry Search
                        </Button>
                    </div>
                ) : results.length === 0 ? (
                    <p className="py-5 text-center text-sm text-slate-400">
                        No players found.
                    </p>
                ) : (
                    <ul className="divide-y divide-white/10">
                        {results.map((player) => {
                            const isFriend = friends.some(
                                (friend) =>
                                    friend.userId === player.userId
                            );

                            const isBlocked = blockedUsers.some(
                                (blocked) =>
                                    blocked.userId === player.userId
                            );

                            const requestSent = sentRequests.some(
                                (request) =>
                                    request.otherUserId === player.userId &&
                                    request.status ===
                                        FriendRequestStatus.Pending
                            );

                            const requestReceived = receivedRequests.some(
                                (request) =>
                                    request.otherUserId === player.userId &&
                                    request.status ===
                                        FriendRequestStatus.Pending
                            );

                            const cannotAdd =
                                isFriend ||
                                isBlocked ||
                                requestSent ||
                                requestReceived;

                            const isSending =
                                sendRequest.isPending &&
                                sendRequest.variables === player.userId;

                            return (
                                <li
                                    key={player.userId}
                                    className="
                                        flex items-center gap-3
                                        py-3
                                    "
                                >
                                    <Avatar
                                        name={player.displayName}
                                        src={player.avatarUrl}
                                        size="sm"
                                    />

                                    <div className="min-w-0 flex-1">
                                        <Link
                                            to={`/players/${player.userId}`}
                                            onClick={onClose}
                                            className="
                                                block truncate
                                                text-sm font-semibold
                                                text-white hover:text-cyan-300
                                            "
                                        >
                                            {player.displayName}
                                        </Link>

                                        <p className="text-xs text-slate-400">
                                            @{player.username}
                                        </p>
                                    </div>

                                    {cannotAdd ? (
                                        <span className="text-xs text-cyan-200">
                                            {isBlocked
                                                ? 'Blocked'
                                                : isFriend
                                                    ? 'Friends'
                                                    : requestSent
                                                        ? 'Request Sent'
                                                        : 'Request Received'}
                                        </span>
                                    ) : (
                                        <Button
                                            size="sm"
                                            disabled={sendRequest.isPending}
                                            isLoading={isSending}
                                            onClick={() => {
                                                sendRequest.mutate(
                                                    player.userId
                                                );
                                            }}
                                        >
                                            <UserRoundPlus size={15} />
                                            Add
                                        </Button>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                )}

                {sendRequest.isSuccess && (
                    <p
                        role="status"
                        className="text-sm text-emerald-300"
                    >
                        Friend request sent successfully.
                    </p>
                )}

                {sendRequest.isError && (
                    <p
                        role="alert"
                        className="text-sm text-rose-300"
                    >
                        {toApiError(sendRequest.error).message}
                    </p>
                )}

                {searchQuery.data && totalPages > 1 && (
                    <div
                        className="
                            flex items-center justify-between
                            border-t border-white/10 pt-4
                        "
                    >
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={page <= 1 || searchQuery.isFetching}
                            onClick={() => {
                                setPage((current) => current - 1);
                            }}
                        >
                            Previous
                        </Button>

                        <span className="text-xs text-slate-300">
                            {page} / {totalPages}
                        </span>

                        <Button
                            variant="outline"
                            size="sm"
                            disabled={
                                page >= totalPages ||
                                searchQuery.isFetching
                            }
                            onClick={() => {
                                setPage((current) => current + 1);
                            }}
                        >
                            Next
                        </Button>
                    </div>
                )}
            </div>
        </Modal>
    );
}