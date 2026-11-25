import { useState } from 'react';

import { Link } from 'react-router';

import {
    ArrowRight,
    Bell,
    BellOff,
    CheckCheck,
    LoaderCircle,
    RefreshCw,
    TriangleAlert,
} from 'lucide-react';

import type { Notification } from '@/types/api';

import { toApiError } from '@/lib/api/apiError';

import { useNotificationPreview, type NotificationPreviewFilter } from '../hooks/useNotificationPreview';

import { useNotificationActions } from '../hooks/useNotificationActions';

import { NotificationPreviewItem } from './NotificationPreviewItem';

interface NotificationDropdownProps {
    id: string;

    unreadCount?: number;

    onClose: () => void;
}

export function NotificationDropdown({
    id,
    unreadCount,
    onClose,
}: NotificationDropdownProps) {
    const [filter, setFilter] =
        useState<NotificationPreviewFilter>('all');

    const notificationsQuery =
        useNotificationPreview(filter);

    const action =
        useNotificationActions({
            feedback: 'toast',
        });

    const notifications =
        notificationsQuery.data?.items ?? [];

    const hasUnread =
        (unreadCount ?? 0) > 0;

    const isMarkingAll =
        action.isPending &&
        action.variables?.kind === 'read-all';

    const countLabel =
        unreadCount !== undefined &&
        unreadCount > 99
            ? '99+'
            : String(unreadCount ?? 0);

    function handleMarkAllRead(): void {
        if (
            action.isPending ||
            !hasUnread
        ) {
            return;
        }

        action.mutate({
            kind: 'read-all',
        });
    }

    function handleMarkRead(
        notification: Notification
    ): void {
        if (
            notification.readAt !== null ||
            action.isPending
        ) {
            return;
        }

        action.mutate({
            kind: 'read',
            notification,
        });
    }

    function handleOpenNotification(
        notification: Notification
    ): void {
        if (notification.readAt === null) {
            // Navigation is handled by React Router.
            // Reading a notification should not delay it.
            action.mutate({
                kind: 'read',
                notification,
            });
        }

        onClose();
    }

    return (
        <section
            id={id}
            className="ink-ui ink-notification-dropdown"
            data-ink-theme="light"
            aria-labelledby={`${id}-title`}
        >
            {/* Decorative Chinese ink header */}

            <header className="ink-notification-dropdown__header">
                <div className="ink-notification-dropdown__heading">
                    <div className="ink-notification-dropdown__title-group">
                        <h2 id={`${id}-title`}>
                            Notifications
                        </h2>

                        {hasUnread && (
                            <span
                                className="ink-notification-dropdown__count"
                                aria-label={
                                    `${unreadCount} unread notifications`
                                }
                            >
                                {countLabel}
                            </span>
                        )}
                    </div>

                    <button
                        type="button"
                        className="ink-notification-dropdown__mark-all"
                        disabled={
                            !hasUnread ||
                            action.isPending
                        }
                        onClick={handleMarkAllRead}
                    >
                        {isMarkingAll ? (
                            <LoaderCircle
                                size={16}
                                className="animate-spin"
                                aria-hidden="true"
                            />
                        ) : (
                            <CheckCheck
                                size={16}
                                aria-hidden="true"
                            />
                        )}

                        {isMarkingAll
                            ? 'Marking...'
                            : 'Mark all as read'}
                    </button>
                </div>

                {/* All and Unread filters */}

                <div className="ink-notification-dropdown__toolbar">
                    <div
                        className="ink-notification-dropdown__tabs"
                        role="group"
                        aria-label="Filter recent notifications"
                    >
                        <button
                            type="button"
                            aria-pressed={filter === 'all'}
                            data-active={filter === 'all'}
                            onClick={() => {
                                setFilter('all');
                            }}
                        >
                            All
                        </button>

                        <button
                            type="button"
                            aria-pressed={filter === 'unread'}
                            data-active={filter === 'unread'}
                            onClick={() => {
                                setFilter('unread');
                            }}
                        >
                            Unread

                            {unreadCount !== undefined && (
                                <span>
                                    ({unreadCount})
                                </span>
                            )}
                        </button>
                    </div>

                    <button
                        type="button"
                        className="ink-notification-dropdown__refresh"
                        aria-label="Refresh recent notifications"
                        title="Refresh notifications"
                        disabled={
                            notificationsQuery.isFetching
                        }
                        onClick={() => {
                            void notificationsQuery.refetch();
                        }}
                    >
                        <RefreshCw
                            size={15}
                            strokeWidth={1.6}
                            aria-hidden="true"
                            className={
                                notificationsQuery.isFetching
                                    ? 'animate-spin'
                                    : undefined
                            }
                        />
                    </button>
                </div>
            </header>

            {/* Scrollable notification preview */}

            <div
                className="ink-notification-dropdown__body"
                aria-busy={
                    notificationsQuery.isPending
                }
            >
                {notificationsQuery.isPending ? (
                    <div
                        className="ink-notification-dropdown__empty"
                        role="status"
                    >
                        <LoaderCircle
                            size={28}
                            className="animate-spin"
                            aria-hidden="true"
                        />

                        <p>
                            Loading notifications...
                        </p>
                    </div>
                ) : notificationsQuery.isError &&
                    !notificationsQuery.data ? (
                    <div
                        className="ink-notification-dropdown__empty"
                        role="alert"
                    >
                        <TriangleAlert
                            size={32}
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
                            className="ink-notification-dropdown__retry"
                            onClick={() => {
                                void notificationsQuery.refetch();
                            }}
                        >
                            Try again
                        </button>
                    </div>
                ) : notifications.length === 0 ? (
                    <div className="ink-notification-dropdown__empty">
                        <div className="ink-notification-dropdown__empty-icon">
                            {filter === 'unread' ? (
                                <BellOff
                                    size={31}
                                    strokeWidth={1.3}
                                    aria-hidden="true"
                                />
                            ) : (
                                <Bell
                                    size={31}
                                    strokeWidth={1.3}
                                    aria-hidden="true"
                                />
                            )}
                        </div>

                        <h3>
                            {filter === 'unread'
                                ? "You're all caught up"
                                : 'No notifications yet'}
                        </h3>

                        <p>
                            {filter === 'unread'
                                ? 'You have no unread notifications.'
                                : 'New notifications will appear here.'}
                        </p>
                    </div>
                ) : (
                    <ul
                        className="ink-notification-dropdown__list"
                        aria-label="Recent notifications"
                    >
                        {notifications.map(notification => (
                            <NotificationPreviewItem
                                key={notification.id}
                                notification={notification}
                                isBusy={action.isPending}
                                onOpen={
                                    handleOpenNotification
                                }
                                onMarkRead={
                                    handleMarkRead
                                }
                            />
                        ))}
                    </ul>
                )}

                {notificationsQuery.isRefetchError && (
                    <p
                        role="alert"
                        className="ink-notification-dropdown__error"
                    >
                        Unable to refresh notifications.
                        Existing notifications are still shown.
                    </p>
                )}

                {action.isError && (
                    <p
                        role="alert"
                        className="ink-notification-dropdown__error"
                    >
                        {toApiError(
                            action.error
                        ).message}
                    </p>
                )}
            </div>

            {/* Full notification center link */}

            <footer className="ink-notification-dropdown__footer">
                <Link
                    to="/notifications"
                    className="ink-notification-dropdown__view-all"
                    onClick={onClose}
                >
                    View all notifications

                    <ArrowRight
                        size={17}
                        strokeWidth={1.7}
                        aria-hidden="true"
                    />
                </Link>
            </footer>
        </section>
    );
}
