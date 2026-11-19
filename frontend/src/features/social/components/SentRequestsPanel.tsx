import {FriendRequestStatus,type FriendRequest} from '@/types/api';

import {Avatar,Button} from '@/components/ui';

import { toApiError } from '@/lib/api/apiError';

import { useFriendRequestActions } from '../hooks/useFriendRequestActions';

interface SentRequestsPanelProps {
    requests: FriendRequest[];
}

function getRequestStatusLabel(
    status: FriendRequestStatus
): string {
    switch (status) {
        case FriendRequestStatus.Pending:
            return 'Pending';

        case FriendRequestStatus.Accepted:
            return 'Accepted';

        case FriendRequestStatus.Declined:
            return 'Declined';

        case FriendRequestStatus.Cancelled:
            return 'Cancelled';
    }
}

export function SentRequestsPanel({
    requests,
}: SentRequestsPanelProps) {
    const action = useFriendRequestActions();

    if (requests.length === 0) {
        return (
            <p className="py-5 text-sm text-slate-400">
                You have not sent any friend requests yet.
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
                {requests.map((request) => {
                    const isPending =
                        request.status ===
                        FriendRequestStatus.Pending;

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
                                <p className="text-sm font-semibold text-white">
                                    {request.displayName}
                                </p>

                                <p className="text-xs text-slate-400">
                                    @{request.username}
                                </p>

                                <p className="mt-1 text-xs text-slate-400">
                                    Sent {new Date(
                                        request.createdAt
                                    ).toLocaleDateString()}
                                </p>
                            </div>

                            <span
                                className={
                                    isPending
                                        ? 'text-xs font-semibold text-amber-300'
                                        : 'text-xs font-semibold text-slate-300'
                                }
                            >
                                {getRequestStatusLabel(request.status)}
                            </span>

                            {isPending && (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={action.isPending}
                                    onClick={() => {
                                        action.mutate({
                                            requestId:
                                                request.requestId,
                                            action: 'cancel',
                                        });
                                    }}
                                >
                                    Cancel
                                </Button>
                            )}
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}