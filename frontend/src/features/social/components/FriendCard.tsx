import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router';
import { MessageCircle } from 'lucide-react';
import { Avatar, Button } from '@/components/ui';
import { type Friend, type PresenceStatus } from '@/types/api';
import { lobbyApi } from '@/features/lobby/api/lobbyApi';
import { toApiError } from '@/lib/api/apiError';
import { OnlineStatus } from './OnlineStatus';
import { FriendActionsMenu } from './FriendActionsMenu';


interface FriendCardProps {
    friend: Friend;
    presenceStatus: PresenceStatus;
    lastSeenAt: string | null;
}

export function FriendCard({
    friend,
    presenceStatus,
    lastSeenAt,
}: FriendCardProps) {
    const navigate = useNavigate();

    const queryClient =
        useQueryClient();

    const conversation = useMutation({
        mutationFn: () =>
            lobbyApi.createConversation(
                friend.userId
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

    return (
        <li className="ink-social__friend-row">
            <Avatar
                name={friend.displayName}
                src={friend.avatarUrl}
                size="md"
                online={presenceStatus !== 0}
            />

            <div className="ink-social__friend-details">
                <Link
                    to={`/players/${friend.userId}`}
                    className="ink-social__friend-name"
                >
                    {friend.displayName ||
                        friend.username}
                </Link>

                <p className="ink-social__friend-handle">
                    @{friend.username}
                </p>

                <OnlineStatus
                    status={presenceStatus}
                    lastSeenAt={lastSeenAt}
                />
            </div>

            <div className="ink-social__friend-actions">
                <Button
                    variant="outline"
                    size="sm"
                    disabled={conversation.isPending}
                    isLoading={conversation.isPending}
                    onClick={() => {
                        conversation.mutate();
                    }}
                >
                    <MessageCircle
                        size={15}
                        aria-hidden="true"
                    />

                    Message
                </Button>

                <FriendActionsMenu
                    friend={friend}
                />
            </div>

            {conversation.isError && (
                <p
                    role="alert"
                    className="ink-social__error ink-social__friend-error"
                >
                    {toApiError(
                        conversation.error
                    ).message}
                </p>
            )}
        </li>
    );
}