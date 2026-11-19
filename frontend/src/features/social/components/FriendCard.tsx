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
    const queryClient = useQueryClient();

    const conversation = useMutation({
        mutationFn: () =>
            lobbyApi.createConversation(friend.userId),

        onSuccess: (result) => {
            void queryClient.invalidateQueries({
                queryKey: ['messages', 'conversations'],
            });

            navigate(
                `/messages/${result.conversationId}`
            );
        },
    });

    return (
        <li
            className="
                flex flex-wrap items-center gap-3
                border-b border-white/10
                py-3 last:border-b-0
            "
        >
            <Avatar
                name={friend.displayName}
                src={friend.avatarUrl}
                size="md"
                online={presenceStatus !== 0}
            />

            <div className="min-w-0 flex-1">
                <Link
                    to={`/players/${friend.userId}`}
                    className="
                        block truncate font-semibold text-white
                        hover:text-cyan-300
                    "
                >
                    {friend.displayName || friend.username}
                </Link>

                <p className="truncate text-xs text-slate-400">
                    @{friend.username}
                </p>

                <OnlineStatus
                    status={presenceStatus}
                    lastSeenAt={lastSeenAt}
                />
            </div>

            <div className="flex items-center gap-2">
                <Button
                    variant="outline"
                    size="sm"
                    disabled={conversation.isPending}
                    isLoading={conversation.isPending}
                    onClick={() => {
                        conversation.mutate();
                    }}
                >
                    <MessageCircle size={15} />
                    Message
                </Button>

                <FriendActionsMenu friend={friend} />
            </div>

            {conversation.isError && (
                <p
                    role="alert"
                    className="w-full text-xs text-rose-300"
                >
                    {toApiError(conversation.error).message}
                </p>
            )}
        </li>
    );
}