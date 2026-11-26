import {Check,X} from 'lucide-react';
import {FriendRequestStatus,type FriendRequest} from '@/types/api';

import {Avatar,Button} from '@/components/ui';

import { toApiError } from '@/lib/api/apiError';

import { useFriendRequestActions } from '../hooks/useFriendRequestActions';

interface FriendRequestsPanelProps {
    requests: FriendRequest[];
    emptyMessage?: string;
}

export function FriendRequestsPanel({
    requests,
}: FriendRequestsPanelProps) {
    const action = useFriendRequestActions();

    const pendingRequests = requests.filter(
        (request) =>
            request.status === FriendRequestStatus.Pending
    );


    return (
        <div className="space-y-3">
            {action.isError && (
                <p
                    role="alert"
                    className="ink-social__error"
                >
                    {toApiError(action.error).message}
                </p>
            )}

            <ul className="ink-social__list">

                {pendingRequests.length === 0 && (
                    <li className="ink-social__muted py-5">
                        {'No pending friend requests.'}
                    </li>
                )}

                {pendingRequests.map((request) => {
                    const isCurrent =
                        action.isPending &&
                        action.variables?.requestId ===
                            request.requestId;

                    return (
                        <li
                            key={request.requestId}
                            className="ink-social__request-row"
                        >
                            <Avatar
                                name={request.displayName}
                                src={request.avatarUrl}
                                size="sm"
                            />

                            <div className="min-w-0 flex-1">
                                <p className="ink-social__request-name">
                                    {request.displayName}
                                </p>

                                <p className="ink-social__muted">
                                    @{request.username}
                                </p>

                                <p className="mt-1 ink-social__muted">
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