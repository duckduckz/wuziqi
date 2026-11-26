import {
    CheckCheck,
    RefreshCw,
    Wifi,
    WifiOff,
} from 'lucide-react';

export type NotificationFilter =
    | 'all'
    | 'unread';

interface NotificationToolbarProps {
    filter: NotificationFilter;
    unreadCount?: number;
    isRefreshing: boolean;
    isBusy: boolean;
    isMarkingAll: boolean;
    isRealtimeConnected: boolean;
    onFilterChange: (
        filter: NotificationFilter
    ) => void;
    onRefresh: () => void;
    onMarkAllRead: () => void;
}

export function NotificationToolbar({
    filter,
    unreadCount,
    isRefreshing,
    isBusy,
    isMarkingAll,
    isRealtimeConnected,
    onFilterChange,
    onRefresh,
    onMarkAllRead,
}: NotificationToolbarProps) {
    return (
        <header className="ink-notifications__toolbar">
            <h2 className="ink-notifications__section-title">
                All Notifications
            </h2>

            <div className="ink-notifications__toolbar-bottom">
                <div
                    className="ink-notifications__tabs"
                    role="group"
                    aria-label="Filter notifications"
                >
                    <button
                        type="button"
                        aria-pressed={filter === 'all'}
                        data-active={filter === 'all'}
                        onClick={() => {
                            onFilterChange('all');
                        }}
                    >
                        All
                    </button>

                    <button
                        type="button"
                        aria-pressed={filter === 'unread'}
                        data-active={filter === 'unread'}
                        onClick={() => {
                            onFilterChange('unread');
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

                <div className="ink-notifications__toolbar-actions">
                    <button
                        type="button"
                        className="ink-notifications__toolbar-action"
                        disabled={
                            isBusy ||
                            unreadCount === undefined ||
                            unreadCount === 0
                        }
                        onClick={onMarkAllRead}
                    >
                        <CheckCheck
                            size={19}
                            strokeWidth={1.5}
                            aria-hidden="true"
                        />

                        {isMarkingAll
                            ? 'Marking...'
                            : 'Mark all as read'}
                    </button>

                    <span
                        className="ink-notifications__toolbar-separator"
                        aria-hidden="true"
                    />

                    <span
                        className="ink-notifications__connection"
                        data-connected={isRealtimeConnected}
                        title={
                            isRealtimeConnected
                                ? 'Realtime updates connected'
                                : 'Using periodic refresh'
                        }
                    >
                        {isRealtimeConnected ? (
                            <Wifi
                                size={18}
                                strokeWidth={1.5}
                                aria-hidden="true"
                            />
                        ) : (
                            <WifiOff
                                size={18}
                                strokeWidth={1.5}
                                aria-hidden="true"
                            />
                        )}

                        {isRealtimeConnected
                            ? 'Live updates'
                            : 'Periodic updates'}
                    </span>

                    <span
                        className="ink-notifications__toolbar-separator"
                        aria-hidden="true"
                    />

                    <button
                        type="button"
                        className="
                            ink-notifications__toolbar-action
                            ink-notifications__refresh
                        "
                        aria-label="Refresh notifications"
                        disabled={
                            isRefreshing ||
                            isBusy
                        }
                        onClick={onRefresh}
                    >
                        <RefreshCw
                            size={18}
                            strokeWidth={1.5}
                            aria-hidden="true"
                            className={
                                isRefreshing
                                    ? 'animate-spin'
                                    : undefined
                            }
                        />

                        Refresh
                    </button>
                </div>
            </div>
        </header>
    );
}