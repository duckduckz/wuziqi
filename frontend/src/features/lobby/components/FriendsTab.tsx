import { useState } from 'react';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { Link, useNavigate } from 'react-router';

import {
    Avatar,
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

    const [error, setError] =
        useState<string | null>(null);

    const friendsQuery = useQuery({
        queryKey: queryKeys.social.friends,

        queryFn: ({ signal }) =>
            lobbyApi.getFriends(signal),

        staleTime: 15_000,
        refetchOnWindowFocus: true,
    });

    /*
     * Keep using the existing global presence cache.
     */
    const presence = queryClient.getQueryData<
        FriendsPresenceSnapshot
    >(queryKeys.social.friendsPresence);

    const presenceQuery = useQuery({
        queryKey: queryKeys.social.friendsPresence,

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

    async function handleMessage(
        friend: Friend
    ): Promise<void> {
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
                    className="text-xs text-ink-red"
                >
                    {error}
                </p>
            )}

            {friendsQuery.isPending ? (
                <p
                    role="status"
                    className="text-sm text-ink-panel-muted"
                >
                    Loading friends...
                </p>
            ) : friendsQuery.isError ? (
                <ErrorState
                    message={toApiError(
                        friendsQuery.error
                    ).message}
                    onRetry={() => {
                        void friendsQuery.refetch();
                    }}
                />
            ) : friends.length === 0 ? (
                <EmptyState
                    title="No friends yet"
                    description="Find players in the Players tab and send a friend request."
                />
            ) : (
                <ul>
                    {friends.map((friend) => {
                        const status =
                            presenceQuery.data?.[friend.userId]
                                ?.status ??
                            friend.presenceStatus;

                        return (
                            <li
                                key={friend.userId}
                                className="ink-lobby__player-row"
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
                                            ink-lobby__player-name
                                            block truncate
                                        "
                                    >
                                        {friend.displayName}
                                    </Link>

                                    <p className="ink-lobby__player-presence">
                                        {presenceLabel(status)}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    className="ink-lobby__player-action"
                                    disabled={
                                        startConversation.isPending
                                    }
                                    onClick={() => {
                                        void handleMessage(friend);
                                    }}
                                >
                                    Message
                                </button>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}