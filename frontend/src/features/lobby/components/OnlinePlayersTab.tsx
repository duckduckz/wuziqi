import { useState } from 'react';
import { Link } from 'react-router';

import { useMutation,useQueryClient } from '@tanstack/react-query';
import {
    Avatar,
    Button,
    EmptyState,
    ErrorState,
} from '@/components/ui';

import { PresenceStatus, type OnlinePlayer } from '@/types/api';
import { queryKeys } from '@/lib/api/queryKeys';
import { toApiError } from '@/lib/api/apiError';
import { lobbyApi } from '../api/lobbyApi';
import { useOnlinePlayers } from '../hooks/useOnlinePlayers';

const PAGE_SIZE = 10;

function getPresenceText(status: PresenceStatus): string {
    switch (status) {
        case PresenceStatus.Online:
            return 'Online';

        case PresenceStatus.InLobby:
            return 'In Lobby';

        case PresenceStatus.InRoom:
            return 'In Room';

        case PresenceStatus.Playing:
            return 'Playing';

        default:
            return 'Offline';
    }
}

export function OnlinePlayersTab() {
    const queryClient = useQueryClient();

    const [page, setPage] = useState(1);
    const [friendsOnly, setFriendsOnly] = useState(false);

    const [requestingId, setRequestingId] =
        useState<string | null>(null);

    const [feedback, setFeedback] =
        useState<string | null>(null);

    const filters = {
        page,
        pageSize: PAGE_SIZE,
        friendsOnly,
    };

    const onlineQuery = useOnlinePlayers(filters);

    const friendRequest = useMutation({
        mutationFn: (player: OnlinePlayer) =>
            lobbyApi.sendFriendRequest(player.userId),

        onSuccess: async () => {
            setFeedback('Friend request sent.');

            await queryClient.invalidateQueries({
                queryKey: queryKeys.social.sentRequests,
            });
        },
    });

    async function handleFriendRequest(
        player: OnlinePlayer
    ): Promise<void> {
        setRequestingId(player.userId);
        setFeedback(null);

        try {
            await friendRequest.mutateAsync(player);
        } catch (reason) {
            setFeedback(toApiError(reason).message);
        } finally {
            setRequestingId(null);
        }
    }

    const players = onlineQuery.data?.items ?? [];

    const totalPages = Math.max(
        1,
        onlineQuery.data?.totalPages ?? 1
    );

    return (
        <div className="space-y-4">
            <label
                className="
                    flex items-center justify-between
                    gap-3 text-sm text-slate-200
                "
            >
                <span>Friends only</span>

                <input
                    type="checkbox"
                    checked={friendsOnly}
                    onChange={(event) => {
                        setFriendsOnly(event.target.checked);
                        setPage(1);
                    }}
                    className="h-4 w-4 accent-cyan-400"
                />
            </label>

            {feedback && (
                <p
                    role="status"
                    className="text-xs text-cyan-200"
                >
                    {feedback}
                </p>
            )}

            {onlineQuery.isPending ? (
                <p role="status" className="text-sm text-slate-400">
                    Loading online players...
                </p>
            ) : onlineQuery.isError ? (
                <ErrorState
                    message={toApiError(onlineQuery.error).message}
                    onRetry={() => {
                        void onlineQuery.refetch();
                    }}
                />
            ) : players.length === 0 ? (
                <EmptyState
                    title="No players online"
                    description={
                        friendsOnly
                            ? 'None of your friends are online right now.'
                            : 'No other players are connected right now.'
                    }
                />
            ) : (
                <ul className="space-y-3">
                    {players.map((player) => (
                        <li
                            key={player.userId}
                            className="
                                flex items-center gap-3
                                rounded-xl border border-white/10
                                bg-slate-900/40 p-2
                            "
                        >
                            <Avatar
                                name={player.displayName}
                                src={player.avatarUrl}
                                size="sm"
                                online={
                                    player.presenceStatus !==
                                    PresenceStatus.Offline
                                }
                            />

                            <div className="min-w-0 flex-1">
                                <Link
                                    to={`/players/${player.userId}`}
                                    className="
                                        block truncate text-sm
                                        font-semibold text-white
                                        hover:text-cyan-300
                                    "
                                >
                                    {player.displayName}
                                </Link>

                                <p className="text-xs text-slate-400">
                                    {getPresenceText(
                                        player.presenceStatus
                                    )}
                                </p>
                            </div>

                            <Button
                                variant="outline"
                                size="sm"
                                disabled={
                                    friendRequest.isPending ||
                                    requestingId === player.userId
                                }
                                onClick={() => {
                                    void handleFriendRequest(player);
                                }}
                            >
                                Add
                            </Button>
                        </li>
                    ))}
                </ul>
            )}

            {onlineQuery.data && totalPages > 1 && (
                <div
                    className="
                        flex items-center justify-between
                        gap-2 border-t border-white/10 pt-3
                    "
                >
                    <Button
                        variant="outline"
                        size="sm"
                        disabled={
                            page <= 1 ||
                            onlineQuery.isFetching
                        }
                        onClick={() =>
                            setPage((previous) =>
                                Math.max(1, previous - 1)
                            )
                        }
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
                            onlineQuery.isFetching
                        }
                        onClick={() =>
                            setPage((previous) =>
                                previous + 1
                            )
                        }
                    >
                        Next
                    </Button>
                </div>
            )}
        </div>
    );
}
