import {Check,X} from 'lucide-react';
import {FriendRequestStatus,type FriendRequest} from '@/types/api';

import {Avatar,Button} from '@/components/ui';

import { toApiError } from '@/lib/api/apiError';

import { useFriendRequestActions } from '../hooks/useFriendRequestActions';

interface FriendRequestsPanelProps {
    requests: FriendRequest[];
}

export function FriendRequestsPanel({
    requests,
}: FriendRequestsPanelProps) {
    const action = useFriendRequestActions();

    const pendingRequests = requests.filter(
        (request) =>
            request.status === FriendRequestStatus.Pending
    );

    if (pendingRequests.length === 0) {
        return (
            <p className="py-5 text-sm text-slate-400">
                No pending friend requests.
            </p>
        );
    }

    return (
        <div className="space-y-3">
            {action.isError && (
                <p
                    role="alert"
                    className="text-sm text-rose-300"
                >
                    {toApiError(action.error).message}
                </p>
            )}

            <ul className="divide-y divide-white/10">
                {pendingRequests.map((request) => {
                    const isCurrent =
                        action.isPending &&
                        action.variables?.requestId ===
                            request.requestId;

                    return (
                        <li
                            key={request.requestId}
                            className="
                                flex flex-wrap items-center
                                gap-3 py-3
                            "
                        >
                            <Avatar
                                name={request.displayName}
                                src={request.avatarUrl}
                                size="sm"
                            />

                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-bold text-white">
                                    {request.displayName}
                                </p>

                                <p className="text-xs text-slate-400">
                                    @{request.username}
                                </p>

                                <p className="mt-1 text-xs text-slate-400">
                                    Wants to add you as a friend
                                </p>
                            </div>

                            <div className="flex items-center gap-2">
                                <Button
                                    size="sm"
                                    disabled={action.isPending}
                                    isLoading={
                                        isCurrent &&
                                        action.variables?.action ===
                                            'accept'
                                    }
                                    onClick={() => {
                                        action.mutate({
                                            requestId:
                                                request.requestId,
                                            action: 'accept',
                                        });
                                    }}
                                >
                                    <Check size={15} />
                                    Accept
                                </Button>

                                <Button
                                    size="sm"
                                    variant="danger"
                                    disabled={action.isPending}
                                    isLoading={
                                        isCurrent &&
                                        action.variables?.action ===
                                            'decline'
                                    }
                                    onClick={() => {
                                        action.mutate({
                                            requestId:
                                                request.requestId,
                                            action: 'decline',
                                        });
                                    }}
                                >
                                    <X size={15} />
                                    Decline
                                </Button>
                            </div>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}