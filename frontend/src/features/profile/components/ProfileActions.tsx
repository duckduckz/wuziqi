import {
    useMutation,
    useQuery,
    useQueryClient,
} from '@tanstack/react-query';

import { Link, useNavigate } from 'react-router';

import {
    UserRoundPlus,
    MessageCircle,
    Gamepad2,
} from 'lucide-react';

import { Button } from '@/components/ui';

import { FriendRequestStatus, RoomStatus, type PlayerProfile } from '@/types/api';

import { messagesApi } from '@/lib/api/messagesApi';
import { queryKeys } from '@/lib/api/queryKeys';
import { toApiError } from '@/lib/api/apiError';

import { socialApi } from '@/features/social/api/socialApi';
import { useSendFriendRequest } from '@/features/social/hooks/useSendFriendRequest';

import { invitesApi } from '@/features/rooms/api/invitesApi';

import { useCurrentRoom } from '@/features/lobby/hooks/useCurrentRoom';

interface ProfileActionsProps {
    profile: PlayerProfile;
    currentUserId: string;
}

export function ProfileActions({
    profile,
    currentUserId,
}: ProfileActionsProps) {
    const navigate = useNavigate();

    const queryClient = useQueryClient();

    const currentRoom = useCurrentRoom();

    const sendFriendRequest =
        useSendFriendRequest();

    const friendsQuery = useQuery({
        queryKey: queryKeys.social.friends,

        queryFn: ({ signal }) =>
            socialApi.getFriends(signal),
    });

    const sentRequestsQuery = useQuery({
        queryKey: queryKeys.social.sentRequests,

        queryFn: ({ signal }) =>
            socialApi.getSentRequests(signal),
    });

    const receivedRequestsQuery = useQuery({
        queryKey: queryKeys.social.receivedRequests,

        queryFn: ({ signal }) =>
            socialApi.getReceivedRequests(signal),
    });

    const blockedUsersQuery = useQuery({
        queryKey: queryKeys.social.blockedUsers,

        queryFn: ({ signal }) =>
            socialApi.getBlockedUsers(signal),
    });

    const isFriend =
        friendsQuery.data?.some(
            (friend) =>
                friend.userId === profile.userId
        ) ?? false;

    const hasSentRequest =
        sentRequestsQuery.data?.some(
            (request) =>
                request.otherUserId === profile.userId &&
                request.status === FriendRequestStatus.Pending
        ) ?? false;

    const hasReceivedRequest =
        receivedRequestsQuery.data?.some(
            (request) =>
                request.otherUserId === profile.userId &&
                request.status === FriendRequestStatus.Pending
        ) ?? false;

    const isBlocked =
        blockedUsersQuery.data?.some(
            (player) =>
                player.userId === profile.userId
        ) ?? false;

    const relationshipReady =
        friendsQuery.isSuccess &&
        sentRequestsQuery.isSuccess &&
        receivedRequestsQuery.isSuccess &&
        blockedUsersQuery.isSuccess;

    const relationshipError =
        friendsQuery.error ??
        sentRequestsQuery.error ??
        receivedRequestsQuery.error ??
        blockedUsersQuery.error;

    const room = currentRoom.room;

    const canInvite = Boolean(
        relationshipReady &&
        isFriend &&
        !isBlocked &&
        !profile.isInRoom &&
        !profile.isPlaying &&
        room &&
        room.hostUserId === currentUserId &&
        room.playerCount === 1 &&
        room.playerCount < room.maxPlayers &&
        (
            room.status === RoomStatus.Waiting ||
            room.status === RoomStatus.Finished
        )
    );

    const conversation = useMutation({
        mutationFn: () =>
            messagesApi.createConversation(
                profile.userId
            ),

        onSuccess: (result) => {
            void queryClient.invalidateQueries({
                queryKey: [
                    'messages',
                    'conversations',
                ],
            });

            navigate(
                `/messages/${result.conversationId}`
            );
        },
    });

    const invitation = useMutation({
        mutationFn: (roomId: string) =>
            invitesApi.sendInvite(
                roomId,
                profile.userId
            ),

        onSuccess: () => {
            void queryClient.invalidateQueries({
                queryKey: queryKeys.invites.all,
            });
        },
    });

    const invitedToCurrentRoom =
        invitation.isSuccess &&
        invitation.variables === room?.id;

    const actionError =
        sendFriendRequest.error ??
        conversation.error ??
        invitation.error ??
        relationshipError;

    const friendButtonLabel =
        isFriend
            ? 'Friends'
            : hasSentRequest
                ? 'Request Sent'
                : hasReceivedRequest
                    ? 'Request Received'
                    : 'Add Friend';

    return (
        <div className="ink-profile__social">
            <div className="ink-profile__social-buttons">
                <Button
                    variant="danger"
                    size="sm"
                    className="ink-profile__primary"
                    disabled={
                        !relationshipReady ||
                        isFriend ||
                        isBlocked ||
                        hasSentRequest ||
                        hasReceivedRequest
                    }
                    isLoading={sendFriendRequest.isPending}
                    onClick={() =>
                        sendFriendRequest.mutate(
                            profile.userId
                        )
                    }
                >
                    <UserRoundPlus
                        size={17}
                        aria-hidden="true"
                    />

                    {friendButtonLabel}
                </Button>

                <Button
                    variant="outline"
                    size="sm"
                    disabled={
                        !relationshipReady ||
                        isBlocked
                    }
                    isLoading={conversation.isPending}
                    onClick={() =>
                        conversation.mutate()
                    }
                >
                    <MessageCircle
                        size={17}
                        aria-hidden="true"
                    />

                    Send Message
                </Button>

                <Button
                    variant="outline"
                    size="sm"
                    disabled={
                        !canInvite ||
                        invitedToCurrentRoom
                    }
                    isLoading={invitation.isPending}
                    onClick={() => {
                        if (room && canInvite) {
                            invitation.mutate(room.id);
                        }
                    }}
                >
                    <Gamepad2
                        size={17}
                        aria-hidden="true"
                    />

                    {invitedToCurrentRoom
                        ? 'Invitation Sent'
                        : 'Invite to Game'}
                </Button>
            </div>

            {hasReceivedRequest && (
                <Link
                    to="/friends"
                    className="ink-profile__text-link"
                >
                    Respond to friend request
                </Link>
            )}

            {relationshipReady &&
                isFriend &&
                !isBlocked &&
                !canInvite && (
                    <p className="ink-profile__muted">
                        {profile.isInRoom || profile.isPlaying
                            ? 'This player is currently busy.'
                            : 'Host a room with an available seat to invite this player.'}

                        {!currentRoom.roomId && (
                            <>
                                {' '}

                                <Link
                                    to="/lobby"
                                    className="ink-profile__text-link"
                                >
                                    Go to Lobby
                                </Link>
                            </>
                        )}
                    </p>
                )}

            {relationshipReady &&
                !isFriend &&
                !isBlocked && (
                    <p className="ink-profile__muted">
                        Add this player as a friend to invite them.
                    </p>
                )}

            {isBlocked && (
                <p className="ink-profile__muted">
                    Unblock this player to interact with them.
                </p>
            )}

            {sendFriendRequest.isSuccess && (
                <p role="status">
                    Friend request sent.
                </p>
            )}

            {invitedToCurrentRoom && (
                <p role="status">
                    Game invitation sent.
                </p>
            )}

            {actionError && (
                <p
                    role="alert"
                    className="ink-profile__error"
                >
                    {toApiError(actionError).message}
                </p>
            )}
        </div>
    );
}