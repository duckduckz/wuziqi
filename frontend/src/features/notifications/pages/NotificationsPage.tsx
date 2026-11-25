import { Fragment, useState } from 'react';
import {
    Bell,
    BellOff,
    ChevronLeft,
    ChevronRight,
    LoaderCircle,
    TriangleAlert,
} from 'lucide-react';
import { Link } from 'react-router';

import { FriendRequestStatus, GameInviteStatus } from '@/types/api';
import { useCurrentRoom } from '@/features/lobby/hooks/useCurrentRoom';
import { toApiError } from '@/lib/api/apiError';
import { NotificationsBanner } from '../components/NotificationsBanner';
import { NotificationsSummary } from '../components/NotificationsSummary';
import { NotificationToolbar, type NotificationFilter } from '../components/NotificationToolbar';
import { NotificationItem } from '../components/NotificationItem';
import { useNotifications } from '../hooks/useNotifications';
import { useNotificationActions, type NotificationAction } from '../hooks/useNotificationActions';
import { getNotificationDateLabel } from '../utils/notificationUtils';

const PAGE_SIZE = 15;

export function NotificationsPage() {
    const [filter, setFilter] =
        useState<NotificationFilter>('all');

    const [page, setPage] =
        useState(1);

    const currentRoom =
        useCurrentRoom();

    const {
        notificationsQuery,
        unreadQuery,
        receivedRequestsQuery,
        receivedInvitesQuery,
        isRealtimeConnected,
        isRefreshing,
        refresh,
    } = useNotifications({
        page,
        pageSize: PAGE_SIZE,
        unreadOnly: filter === 'unread',
    });

    const action =
        useNotificationActions();

    const notifications =
        notificationsQuery.data?.items ?? [];

    const unreadCount =
        unreadQuery.data?.unreadCount;

    const receivedRequests =
        receivedRequestsQuery.data ?? [];

    const receivedInvites =
        receivedInvitesQuery.data ?? [];

    const pendingFriendRequests =
        receivedRequests.filter(
            request =>
                request.status ===
                FriendRequestStatus.Pending
        );

    const pendingGameInvites =
        receivedInvites.filter(
            invite =>
                invite.status ===
                GameInviteStatus.Pending
        );

    // Lookup current business entities by ID.

    const friendRequestsById =
        new Map(
            receivedRequests.map(request => [
                request.requestId,
                request,
            ])
        );

    const gameInvitesById =
        new Map(
            receivedInvites.map(invite => [
                invite.id,
                invite,
            ])
        );

    const requestsAvailable =
        receivedRequestsQuery.isSuccess &&
        !receivedRequestsQuery.isError;

    const invitesAvailable =
        receivedInvitesQuery.isSuccess &&
        !receivedInvitesQuery.isError;

    const totalCount =
        notificationsQuery.data?.totalCount ?? 0;

    const totalPages = Math.max(
        1,
        notificationsQuery.data?.totalPages ?? 1
    );

    const firstItem =
        notifications.length > 0
            ? (page - 1) * PAGE_SIZE + 1
            : 0;

    const lastItem =
        notifications.length > 0
            ? firstItem + notifications.length - 1
            : 0;

    function handleFilterChange(
        nextFilter: NotificationFilter
    ): void {
        setFilter(nextFilter);
        setPage(1);
    }

    function handleAction(
        input: NotificationAction
    ): void {
        if (action.isPending) {
            return;
        }

        action.mutate(input, {
            onSuccess: () => {
                // Reading notifications may remove
                // items from the unread-only list.
                if (filter === 'unread') {
                    setPage(1);
                }
            },
        });
    }

    return (
        <div
            className="ink-ui ink-notifications"
            data-ink-theme="light"
        >
            {/* Chinese ink landscape banner */}

            <NotificationsBanner />

            {/* Notification summary */}

            <NotificationsSummary
                unreadCount={
                    unreadQuery.isError
                        ? undefined
                        : unreadCount
                }
                pendingFriendRequests={
                    requestsAvailable
                        ? pendingFriendRequests.length
                        : undefined
                }
                pendingGameInvites={
                    invitesAvailable
                        ? pendingGameInvites.length
                        : undefined
                }
            />

            {/* Main notification sheet */}

            <section
                className="ink-notifications__sheet"
                aria-label="Notification center"
            >
                <NotificationToolbar
                    filter={filter}
                    unreadCount={
                        unreadQuery.isError
                            ? undefined
                            : unreadCount
                    }
                    isRefreshing={isRefreshing}
                    isBusy={action.isPending}
                    isMarkingAll={
                        action.isPending &&
                        action.variables?.kind ===
                            'read-all'
                    }
                    isRealtimeConnected={
                        isRealtimeConnected
                    }
                    onFilterChange={
                        handleFilterChange
                    }
                    onRefresh={refresh}
                    onMarkAllRead={() => {
                        handleAction({
                            kind: 'read-all',
                        });
                    }}
                />

                {/* Action feedback */}

                {action.isError && (
                    <div
                        className="
                            ink-notifications__feedback
                            ink-notifications__feedback--error
                        "
                        role="alert"
                    >
                        <TriangleAlert
                            size={18}
                            aria-hidden="true"
                        />

                        <p>
                            {toApiError(action.error).message}
                        </p>
                    </div>
                )}

                {action.isSuccess && (
                    <div
                        className={
                            action.data.readFailed
                                ? 'ink-notifications__feedback ink-notifications__feedback--error'
                                : 'ink-notifications__feedback ink-notifications__feedback--success'
                        }
                        role="status"
                    >
                        <p>
                            {action.data.message}

                            {action.data.readFailed && (
                                <>
                                    {' '}The notification
                                    could not be marked
                                    as read.
                                </>
                            )}
                        </p>
                    </div>
                )}

                {/* Related data availability */}

                {(receivedRequestsQuery.isError ||
                    receivedInvitesQuery.isError) && (
                    <div
                        className="
                            ink-notifications__feedback
                            ink-notifications__feedback--error
                        "
                        role="alert"
                    >
                        <TriangleAlert
                            size={17}
                            aria-hidden="true"
                        />

                        <p>
                            Some request or invitation
                            statuses could not be loaded.
                            Refresh before responding.
                        </p>
                    </div>
                )}

                {/* Notification history */}

                <div className="ink-notifications__body">
                    {notificationsQuery.isPending ? (
                        <div
                            className="ink-notifications__empty"
                            role="status"
                        >
                            <LoaderCircle
                                size={32}
                                className="animate-spin"
                                aria-hidden="true"
                            />

                            <p>Loading notifications...</p>
                        </div>
                    ) : notificationsQuery.isError &&
                        !notificationsQuery.data ? (
                        <div
                            className="ink-notifications__empty"
                            role="alert"
                        >
                            <TriangleAlert
                                size={40}
                                strokeWidth={1.4}
                                aria-hidden="true"
                            />

                            <h3>
                                Unable to load notifications
                            </h3>

                            <p>
                                {toApiError(
                                    notificationsQuery.error
                                ).message}
                            </p>

                            <button
                                type="button"
                                className="
                                    ink-notifications__button
                                    ink-notifications__button--outline
                                "
                                onClick={refresh}
                            >
                                Try again
                            </button>
                        </div>
                    ) : notifications.length === 0 ? (
                        <div className="ink-notifications__empty">
                            <div className="ink-notifications__empty-art">
                                <img
                                    src="/assets/ink/decorations/mountain-silhouette.webp"
                                    alt=""
                                    draggable={false}
                                />

                                <div className="ink-notifications__empty-icon">
                                    {filter === 'unread' ? (
                                        <BellOff
                                            size={40}
                                            strokeWidth={1.3}
                                            aria-hidden="true"
                                        />
                                    ) : (
                                        <Bell
                                            size={40}
                                            strokeWidth={1.3}
                                            aria-hidden="true"
                                        />
                                    )}
                                </div>
                            </div>

                            <h3>
                                {page > 1
                                    ? 'No notifications on this page'
                                    : filter === 'unread'
                                        ? "You're all caught up"
                                        : 'No notifications yet'}
                            </h3>

                            <p>
                                {page > 1
                                    ? 'Return to the previous page.'
                                    : filter === 'unread'
                                        ? 'You have no unread notifications.'
                                        : 'New messages, friend requests and game invitations will appear here.'}
                            </p>

                            {page > 1 ? (
                                <button
                                    type="button"
                                    className="
                                        ink-notifications__button
                                        ink-notifications__button--outline
                                    "
                                    onClick={() => {
                                        setPage(previous =>
                                            Math.max(
                                                1,
                                                previous - 1
                                            )
                                        );
                                    }}
                                >
                                    Previous page
                                </button>
                            ) : filter === 'unread' ? (
                                <button
                                    type="button"
                                    className="
                                        ink-notifications__button
                                        ink-notifications__button--outline
                                    "
                                    onClick={() => {
                                        handleFilterChange('all');
                                    }}
                                >
                                    View all notifications
                                </button>
                            ) : (
                                <Link
                                    to="/lobby"
                                    className="
                                        ink-notifications__button
                                        ink-notifications__button--outline
                                    "
                                >
                                    Return to Lobby
                                </Link>
                            )}
                        </div>
                    ) : (
                        <ul className="ink-notifications__list">
                            {notifications.map(
                                (notification, index) => {
                                    const previous =
                                        notifications[index - 1];

                                    const showDate =
                                        !previous ||
                                        new Date(
                                            previous.createdAt
                                        ).toDateString() !==
                                        new Date(
                                            notification.createdAt
                                        ).toDateString();

                                    const relatedId =
                                        notification.relatedEntityId;

                                    const isProcessing =
                                        action.isPending &&
                                        action.variables !== undefined &&
                                        'notification' in action.variables &&
                                        action.variables.notification.id ===
                                            notification.id;

                                    return (
                                        <Fragment
                                            key={notification.id}
                                        >
                                            {showDate && (
                                                <li className="ink-notifications__date">
                                                    {getNotificationDateLabel(
                                                        notification.createdAt
                                                    )}
                                                </li>
                                            )}

                                            <NotificationItem
                                                notification={
                                                    notification
                                                }
                                                friendRequest={
                                                    relatedId
                                                        ? friendRequestsById.get(
                                                            relatedId
                                                        )
                                                        : undefined
                                                }
                                                gameInvite={
                                                    relatedId
                                                        ? gameInvitesById.get(
                                                            relatedId
                                                        )
                                                        : undefined
                                                }
                                                requestsAvailable={
                                                    requestsAvailable
                                                }
                                                invitesAvailable={
                                                    invitesAvailable
                                                }
                                                currentRoomId={
                                                    currentRoom.roomId
                                                }
                                                isBusy={
                                                    action.isPending
                                                }
                                                isProcessing={
                                                    isProcessing
                                                }
                                                onAction={
                                                    handleAction
                                                }
                                            />
                                        </Fragment>
                                    );
                                }
                            )}
                        </ul>
                    )}

                    {notificationsQuery.isRefetchError && (
                        <p
                            role="alert"
                            className="ink-notifications__muted"
                        >
                            Unable to refresh notifications.
                            Previously loaded notifications
                            are still displayed.
                        </p>
                    )}
                </div>

                {/* Pagination */}

                <footer className="ink-notifications__pagination">
                    <span className="ink-notifications__pagination-info">
                        {totalCount > 0
                            ? `Showing ${firstItem}–${lastItem} of ${totalCount}`
                            : '0 notifications'}
                    </span>

                    <div className="ink-notifications__pagination-actions">
                        <button
                            type="button"
                            className="
                                ink-notifications__button
                                ink-notifications__button--outline
                            "
                            aria-label="Previous notification page"
                            disabled={
                                page <= 1 ||
                                notificationsQuery.isFetching ||
                                action.isPending
                            }
                            onClick={() => {
                                setPage(previous =>
                                    Math.max(
                                        1,
                                        previous - 1
                                    )
                                );
                            }}
                        >
                            <ChevronLeft
                                size={17}
                                aria-hidden="true"
                            />

                            Previous
                        </button>

                        <span>
                            {page} / {totalPages}
                        </span>

                        <button
                            type="button"
                            className="
                                ink-notifications__button
                                ink-notifications__button--outline
                            "
                            aria-label="Next notification page"
                            disabled={
                                page >= totalPages ||
                                notificationsQuery.isFetching ||
                                action.isPending
                            }
                            onClick={() => {
                                setPage(previous =>
                                    Math.min(
                                        totalPages,
                                        previous + 1
                                    )
                                );
                            }}
                        >
                            Next

                            <ChevronRight
                                size={17}
                                aria-hidden="true"
                            />
                        </button>
                    </div>
                </footer>
            </section>
        </div>
    );
}
