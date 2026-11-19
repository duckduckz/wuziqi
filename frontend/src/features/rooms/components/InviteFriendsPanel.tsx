import { useState } from 'react';

import {
    useMutation,
    useQuery,
} from '@tanstack/react-query';

import { UserRoundPlus } from 'lucide-react';

import {
    Avatar,
    Button,
    Panel,
} from '@/components/ui';

import {
    PresenceStatus,
    type Guid,
    type RoomDetails,
} from '@/types/api';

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
    const [searchText, setSearchText] = useState('');
    const [invitedIds, setInvitedIds] = useState<Set<Guid>>(
        () => new Set()
    );

    const [feedback, setFeedback] = useState<string | null>(
        null
    );

    const friendsQuery = useQuery({
        queryKey: queryKeys.social.friends,

        queryFn: ({ signal }) =>
            lobbyApi.getFriends(signal),

        staleTime: 15_000,
    });

    const sendInvite = useMutation({
        mutationFn: (friendId: Guid) =>
            invitesApi.sendInvite(room.id, friendId),

        onSuccess: (result) => {
            setInvitedIds((current) => {
                const next = new Set(current);
                next.add(result.inviteeUserId);
                return next;
            });

            setFeedback('Invitation sent successfully.');
        },

        onError: (reason: unknown) => {
            setFeedback(toApiError(reason).message);
        },
    });

    const friends = (friendsQuery.data ?? []).filter(
        (friend) => {
            const term = searchText.trim().toLowerCase();

            return (
                friend.displayName.toLowerCase().includes(term) ||
                friend.username.toLowerCase().includes(term)
            );
        }
    );

    return (
        <Panel
            title="Invite Friends"
            action={
                <UserRoundPlus
                    size={18}
                    className="text-cyan-300"
                />
            }
        >
            <div className="space-y-4">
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
                        setSearchText(event.target.value);
                    }}
                    placeholder="Search friends..."
                    className="
                        min-h-10 w-full rounded-xl
                        border border-cyan-400/25
                        bg-slate-950/65 px-3
                        text-sm text-white
                        outline-none focus:border-cyan-300
                    "
                />

                {feedback && (
                    <p
                        role="status"
                        className="text-xs text-cyan-200"
                    >
                        {feedback}
                    </p>
                )}

                {friendsQuery.isPending && (
                    <p className="text-sm text-slate-400">
                        Loading friends...
                    </p>
                )}

                {friendsQuery.isError && (
                    <p role="alert" className="text-sm text-rose-300">
                        {toApiError(friendsQuery.error).message}
                    </p>
                )}

                {friendsQuery.isSuccess && friends.length === 0 && (
                    <p className="text-sm text-slate-400">
                        No matching friends found.
                    </p>
                )}

                <ul className="max-h-64 space-y-3 overflow-y-auto">
                    {friends.map((friend) => {
                        const alreadyInvited = invitedIds.has(
                            friend.userId
                        );

                        const busyElsewhere =
                            friend.presenceStatus === PresenceStatus.InRoom ||
                            friend.presenceStatus === PresenceStatus.Playing;

                        const isSending =
                            sendInvite.isPending &&
                            sendInvite.variables === friend.userId;

                        const isDisabled =
                            alreadyInvited ||
                            busyElsewhere ||
                            sendInvite.isPending ||
                            room.playerCount >= room.maxPlayers;

                        return (
                            <li
                                key={friend.userId}
                                className="flex items-center gap-3"
                            >
                                <Avatar
                                    name={friend.displayName}
                                    src={friend.avatarUrl}
                                    size="sm"
                                    online={
                                        friend.presenceStatus !== PresenceStatus.Offline
                                    }
                                />

                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-medium text-white">
                                        {friend.displayName}
                                    </p>

                                    <p className="text-xs text-slate-400">
                                        {busyElsewhere
                                            ? 'In a room/game'
                                            : friend.presenceStatus === PresenceStatus.Offline
                                                ? 'Offline'
                                                : 'Available'}
                                    </p>
                                </div>

                                <Button
                                    size="sm"
                                    variant={alreadyInvited ? 'outline' : 'primary'}
                                    disabled={isDisabled}
                                    isLoading={isSending}
                                    onClick={() => {
                                        setFeedback(null);
                                        sendInvite.mutate(friend.userId);
                                    }}
                                >
                                    {alreadyInvited ? 'Invited' : 'Invite'}
                                </Button>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </Panel>
    );
}
