import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { UserRoundPlus } from 'lucide-react';

import { Avatar } from '@/components/ui';

import { PresenceStatus, type Guid, type RoomDetails } from '@/types/api';

import { queryKeys } from '@/lib/api/queryKeys';
import { toApiError } from '@/lib/api/apiError';

import { lobbyApi } from '@/features/lobby/api/lobbyApi';
import { invitesApi } from '../api/invitesApi';

interface InviteFriendsPanelProps {
    room: RoomDetails;
}

export function InviteFriendsPanel({
    room,
}: InviteFriendsPanelProps) {
    const [searchText, setSearchText] =
        useState('');

    const [invitedIds, setInvitedIds] =
        useState<Set<Guid>>(
            () => new Set()
        );

    const [feedback, setFeedback] =
        useState<string | null>(null);

    const friendsQuery = useQuery({
        queryKey: queryKeys.social.friends,

        queryFn: ({ signal }) =>
            lobbyApi.getFriends(signal),

        staleTime: 15_000,
    });

    const sendInvite = useMutation({
        mutationFn: (friendId: Guid) =>
            invitesApi.sendInvite(
                room.id,
                friendId
            ),

        onSuccess: (result) => {
            setInvitedIds((current) => {
                const next = new Set(current);

                next.add(result.inviteeUserId);

                return next;
            });

            setFeedback(
                'Invitation sent successfully.'
            );
        },

        onError: (reason: unknown) => {
            setFeedback(
                toApiError(reason).message
            );
        },
    });

    const friends = (
        friendsQuery.data ?? []
    ).filter((friend) => {
        const term =
            searchText.trim().toLowerCase();

        return (
            friend.displayName
                .toLowerCase()
                .includes(term) ||
            friend.username
                .toLowerCase()
                .includes(term)
        );
    });

    return (
        <section
            className="ink-room__section"
            aria-labelledby="invite-friends-heading"
        >
            <h2
                id="invite-friends-heading"
                className="ink-room__section-heading"
            >
                Invite Friends

                <UserRoundPlus
                    size={18}
                    aria-hidden="true"
                />
            </h2>

            <div className="ink-room__invite-content">
                <label
                    htmlFor="invite-friend-search"
                    className="sr-only"
                >
                    Search friends
                </label>

                <input
                    id="invite-friend-search"
                    type="search"
                    value={searchText}
                    onChange={(event) => {
                        setSearchText(
                            event.target.value
                        );
                    }}
                    placeholder="Search friends..."
                    className="ink-room__input"
                />

                {feedback && (
                    <p
                        role="status"
                        className="ink-room__feedback"
                    >
                        {feedback}
                    </p>
                )}

                {friendsQuery.isPending && (
                    <p className="ink-room__muted">
                        Loading friends...
                    </p>
                )}

                {friendsQuery.isError && (
                    <p
                        role="alert"
                        className="ink-room__error"
                    >
                        {toApiError(
                            friendsQuery.error
                        ).message}
                    </p>
                )}

                {friendsQuery.isSuccess &&
                    friends.length === 0 && (
                    <p className="ink-room__muted">
                        No matching friends found.
                    </p>
                )}

                <ul className="ink-room__friends-list">
                    {friends.map((friend) => {
                        const alreadyInvited =
                            invitedIds.has(
                                friend.userId
                            );

                        const busyElsewhere =
                            friend.presenceStatus ===
                                PresenceStatus.InRoom ||
                            friend.presenceStatus ===
                                PresenceStatus.Playing;

                        const isSending =
                            sendInvite.isPending &&
                            sendInvite.variables ===
                                friend.userId;

                        const isDisabled =
                            alreadyInvited ||
                            busyElsewhere ||
                            sendInvite.isPending ||
                            room.playerCount >=
                                room.maxPlayers;

                        return (
                            <li
                                key={friend.userId}
                                className="ink-room__friend-row"
                            >
                                <Avatar
                                    name={friend.displayName}
                                    src={friend.avatarUrl}
                                    size="sm"
                                    online={
                                        friend.presenceStatus !==
                                        PresenceStatus.Offline
                                    }
                                />

                                <div className="ink-room__friend-info">
                                    <p className="ink-room__friend-name">
                                        {friend.displayName}
                                    </p>

                                    <p className="ink-room__friend-status">
                                        {busyElsewhere
                                            ? 'In a room/game'
                                            : friend.presenceStatus ===
                                                PresenceStatus.Offline
                                                ? 'Offline'
                                                : 'Available'}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    className="ink-room__invite-button"
                                    disabled={isDisabled}
                                    aria-label={
                                        `${alreadyInvited
                                            ? 'Invited'
                                            : 'Invite'} ${friend.displayName}`
                                    }
                                    aria-busy={isSending}
                                    onClick={() => {
                                        setFeedback(null);

                                        sendInvite.mutate(
                                            friend.userId
                                        );
                                    }}
                                >
                                    {alreadyInvited
                                        ? 'Invited'
                                        : isSending
                                            ? 'Sending...'
                                            : 'Invite'}
                                </button>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </section>
    );
}
