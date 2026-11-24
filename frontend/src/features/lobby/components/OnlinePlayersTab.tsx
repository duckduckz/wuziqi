import { useState } from 'react';
import { Link } from 'react-router';

import { UserRoundPlus, MessageCircle } from 'lucide-react';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import {
    Avatar,
    Button,
    EmptyState,
    ErrorState,
} from '@/components/ui';

import { PresenceStatus, type OnlinePlayer } from '@/types/api';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { queryKeys } from '@/lib/api/queryKeys';
import { toApiError } from '@/lib/api/apiError';
import { lobbyApi } from '../api/lobbyApi';
import { useOnlinePlayers } from '../hooks/useOnlinePlayers';
import { PlayerMessageDialog } from './PlayerMessageDialog';

const PAGE_SIZE = 10;

function getPresenceText(
    status: PresenceStatus
): string {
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

function getPlayerName(
    player: OnlinePlayer
): string {
    return (
        player.displayName?.trim() ||
        player.username?.trim() ||
        'Anonymous'
    );
}

interface ActiveConversation {
    player: OnlinePlayer;
    conversationId: string;
}

export function OnlinePlayersTab() {
    const queryClient = useQueryClient();

    const { isRegistered } = useAuth();

    const [page, setPage] = useState(1);

    const [friendsOnly, setFriendsOnly] =
        useState(false);

    const [feedback, setFeedback] =
        useState<string | null>(null);

    const [
        activeConversation,
        setActiveConversation,
    ] = useState<ActiveConversation | null>(
        null
    );

    const filters = {
        page,
        pageSize: PAGE_SIZE,
        friendsOnly,
    };

    const onlineQuery = useOnlinePlayers(
        filters,
        isRegistered
    );


    // Friend request

    const friendRequest = useMutation({
        mutationFn: (player: OnlinePlayer) =>
            lobbyApi.sendFriendRequest(
                player.userId
            ),

        onSuccess: async () => {
            setFeedback('Friend request sent.');

            await queryClient.invalidateQueries({
                queryKey:
                    queryKeys.social.sentRequests,
            });
        },

        onError: (error) => {
            setFeedback(
                toApiError(error).message
            );
        },
    });

    function handleFriendRequest(
        player: OnlinePlayer
    ): void {
        if (
            !isRegistered ||
            player.isGuest !== false ||
            friendRequest.isPending
        ) {
            return;
        }

        setFeedback(null);

        friendRequest.mutate(player);
    }


    // private conversation

    const startConversation = useMutation({
        mutationFn: (player: OnlinePlayer) =>
            lobbyApi.createConversation(
                player.userId
            ),


        onSuccess: (result, player) => {
            void queryClient.invalidateQueries({
                queryKey: [
                    'messages',
                    'conversations',
                ],
            });

            setActiveConversation({
                player,
                conversationId:
                    result.conversationId,
            });
        },


        onError: (error) => {
            setFeedback(
                toApiError(error).message
            );
        },
    });

    function handleMessage(
        player: OnlinePlayer
    ): void {
        if (
            !isRegistered ||
            player.isGuest !== false ||
            startConversation.isPending
        ) {
            return;
        }

        setFeedback(null);

        startConversation.mutate(player);
    }

    const players =
        onlineQuery.data?.items ?? [];

    const totalPages = Math.max(
        1,
        onlineQuery.data?.totalPages ?? 1
    );

    return (
        <div className="space-y-4">
            {/* Online player count and filter */}

            <div
                className="
                    flex flex-wrap items-center
                    justify-between gap-3
                    text-sm
                "
            >
                <span className="inline-flex items-center gap-2">
                    <span
                        aria-hidden="true"
                        className="
                            h-2.5 w-2.5 rounded-full
                            bg-[#5B9D72]
                        "
                    />

                    <span className="text-ink-panel-text">
                        Online (
                        {onlineQuery.data?.totalCount ?? 0}
                        )
                    </span>
                </span>

                <label
                    className="
                        inline-flex items-center
                        gap-2 text-xs
                        text-ink-panel-text
                    "
                >
                    <input
                        type="checkbox"
                        checked={friendsOnly}
                        onChange={(event) => {
                            setFriendsOnly(
                                event.target.checked
                            );

                            setPage(1);
                        }}
                        className="ink-checkbox"
                    />

                    Friends only
                </label>
            </div>

            {feedback && (
                <p
                    role="status"
                    className="text-xs text-ink-jade"
                >
                    {feedback}
                </p>
            )}

            {/* online players */}

            {onlineQuery.isPending ? (
                <p
                    role="status"
                    className="text-sm text-ink-panel-muted"
                >
                    Loading online players...
                </p>
            ) : onlineQuery.isError ? (
                <ErrorState
                    message={toApiError(
                        onlineQuery.error
                    ).message}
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
                <ul>
                    {players.map((player) => {
                        const name =
                            getPlayerName(player);

                        const canInteract =
                            isRegistered &&
                            player.isGuest === false;

                        return (
                            <li
                                key={player.userId}
                                className="ink-lobby__player-row"
                            >
                                <Avatar
                                    name={name}
                                    src={
                                        player.avatarUrl ||
                                        undefined
                                    }
                                    size="sm"
                                    online={
                                        player.presenceStatus !==
                                        PresenceStatus.Offline
                                    }
                                />

                                <div className="min-w-0 flex-1">
                                    {/* Guest names are not links */}

                                    {player.isGuest !== false ? (
                                        <span
                                            title={name}
                                            className="
                                                ink-lobby__player-name
                                                block truncate
                                            "
                                        >
                                            {name}
                                        </span>
                                    ) : (
                                        <Link
                                            to={`/players/${player.userId}`}
                                            title={name}
                                            className="
                                                ink-lobby__player-name
                                                block truncate
                                            "
                                        >
                                            {name}
                                        </Link>
                                    )}

                                    <p className="ink-lobby__player-presence">
                                        {getPresenceText(
                                            player.presenceStatus
                                        )}
                                    </p>
                                </div>

                                {canInteract ? (
                                    <div className="ink-lobby__player-actions">
                                        {/* Add friend */}

                                        <button
                                            type="button"
                                            className="ink-lobby__player-action"
                                            aria-label={`Add ${name}`}
                                            title="Send friend request"
                                            disabled={
                                                friendRequest.isPending
                                            }
                                            onClick={() => {
                                                handleFriendRequest(
                                                    player
                                                );
                                            }}
                                        >
                                            <UserRoundPlus
                                                size={14}
                                                aria-hidden="true"
                                            />

                                            <span>Add</span>
                                        </button>

                                        {/* Private message */}

                                        <button
                                            type="button"
                                            className="
                                                ink-lobby__player-action
                                                ink-lobby__player-action--message
                                            "
                                            aria-label={`Message ${name}`}
                                            title="Send private message"
                                            disabled={
                                                startConversation.isPending
                                            }
                                            onClick={() => {
                                                handleMessage(
                                                    player
                                                );
                                            }}
                                        >
                                            <MessageCircle
                                                size={14}
                                                aria-hidden="true"
                                            />

                                            <span>Message</span>
                                        </button>
                                    </div>
                                ) : player.isGuest === true ? (
                                    <span className="ink-lobby__guest-label">
                                        Guest
                                    </span>
                                ) : null}
                            </li>
                        );
                    })}
                </ul>
            )}

            {/* pagination */}

            {onlineQuery.data && totalPages > 1 && (
                <div
                    className="
                        flex items-center justify-between
                        gap-3 border-t
                        border-ink-panel-border pt-3
                    "
                >
                    <Button
                        variant="outline"
                        size="sm"
                        disabled={
                            page <= 1 ||
                            onlineQuery.isFetching
                        }
                        onClick={() => {
                            setPage((previous) =>
                                Math.max(
                                    1,
                                    previous - 1
                                )
                            );
                        }}
                    >
                        Previous
                    </Button>

                    <span className="text-xs text-ink-panel-muted">
                        {page} / {totalPages}
                    </span>

                    <Button
                        variant="outline"
                        size="sm"
                        disabled={
                            page >= totalPages ||
                            onlineQuery.isFetching
                        }
                        onClick={() => {
                            setPage((previous) =>
                                previous + 1
                            );
                        }}
                    >
                        Next
                    </Button>
                </div>
            )}

            {/* private conversation dialog */}

            {activeConversation && isRegistered && (
                <PlayerMessageDialog
                    key={
                        activeConversation.conversationId
                    }
                    conversationId={
                        activeConversation.conversationId
                    }
                    playerName={
                        getPlayerName(
                            activeConversation.player
                        )
                    }
                    onClose={() => {
                        setActiveConversation(null);
                    }}
                />
            )}
        </div>
    );
}
