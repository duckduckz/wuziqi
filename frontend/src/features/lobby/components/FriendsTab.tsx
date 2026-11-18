import { useState } from 'react';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { Link, useNavigate } from 'react-router';

import {
    Avatar,
    Button,
    EmptyState,
    ErrorState,
} from '@/components/ui';

import { PresenceStatus, type Friend } from '@/types/api';
import type { FriendsPresenceSnapshot } from '@/types/realtime';
import { queryKeys } from '@/lib/api/queryKeys';
import { toApiError } from '@/lib/api/apiError';
import { lobbyApi } from '../api/lobbyApi';

function presenceLabel(status: PresenceStatus): string {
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

export function FriendsTab() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const [error, setError] = useState<string | null>(null);

    const friendsQuery = useQuery({
        queryKey: queryKeys.social.friends,

        queryFn: ({ signal }) =>
            lobbyApi.getFriends(signal),

        staleTime: 15_000,
        refetchOnWindowFocus: true,
    });

    // global phase 06 coordinator maintains this cache.
    const presence = queryClient.getQueryData<
        FriendsPresenceSnapshot
    >(queryKeys.social.friendsPresence);

    const presenceQuery = useQuery({
        queryKey: queryKeys.social.friendsPresence,

        // only subscribe to the cache maintained by usePresence.
        enabled: false,
        queryFn: async () => presence ?? {},
        initialData: presence,
    });

    const startConversation = useMutation({
        mutationFn: (friend: Friend) =>
            lobbyApi.createConversation(friend.userId),

        onSuccess: (result) => {
            navigate(
                `/messages/${result.conversationId}`
            );
        },
    });

    async function handleMessage(friend: Friend) {
        setError(null);

        try {
            await startConversation.mutateAsync(friend);
        } catch (reason) {
            setError(toApiError(reason).message);
        }
    }

    const friends = friendsQuery.data ?? [];

    return (
        <div className="space-y-4">
            {error && (
                <p
                    role="alert"
                    className="text-xs text-rose-300"
                >
                    {error}
                </p>
            )}

            {friendsQuery.isPending ? (
                <p role="status" className="text-sm text-slate-400">
                    Loading friends...
                </p>
            ) : friendsQuery.isError ? (
                <ErrorState
                    message={toApiError(friendsQuery.error).message}
                    onRetry={() => {
                        void friendsQuery.refetch();
                    }}
                />
            ) : friends.length === 0 ? (
                <EmptyState
                    title="No friends yet"
                    description="Find players in the Online tab and send a friend request."
                />
            ) : (
                <ul className="space-y-3">
                    {friends.map((friend) => {
                        const status =
                            presenceQuery.data?.[friend.userId]
                                ?.status ??
                            friend.presenceStatus;

                        return (
                            <li
                                key={friend.userId}
                                className="
                                    flex items-center gap-3
                                    rounded-xl border border-white/10
                                    bg-slate-900/40 p-2
                                "
                            >
                                <Avatar
                                    name={friend.displayName}
                                    src={friend.avatarUrl}
                                    size="sm"
                                    online={
                                        status !==
                                        PresenceStatus.Offline
                                    }
                                />

                                <div className="min-w-0 flex-1">
                                    <Link
                                        to={`/players/${friend.userId}`}
                                        className="
                                            block truncate text-sm
                                            font-semibold text-white
                                            hover:text-cyan-300
                                        "
                                    >
                                        {friend.displayName}
                                    </Link>

                                    <p className="text-xs text-slate-400">
                                        {presenceLabel(status)}
                                    </p>
                                </div>

                                <Button
                                    size="sm"
                                    variant="outline"
                                    disabled={startConversation.isPending}
                                    onClick={() => {
                                        void handleMessage(friend);
                                    }}
                                >
                                    Message
                                </Button>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}
