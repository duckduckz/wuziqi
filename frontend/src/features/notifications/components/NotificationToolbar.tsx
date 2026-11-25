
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
            <div className="ink-notifications__toolbar-top">
                <h2 className="ink-notifications__section-title">
                    All Notifications
                </h2>

                <button
                    type="button"
                    className="
                        ink-notifications__button
                        ink-notifications__button--outline
                    "
                    disabled={
                        isBusy ||
                        unreadCount === undefined ||
                        unreadCount === 0
                    }
                    onClick={onMarkAllRead}
                >
                    <CheckCheck
                        size={17}
                        aria-hidden="true"
                    />

                    {isMarkingAll
                        ? 'Marking...'
                        : 'Mark all as read'}
                </button>
            </div>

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
                                size={14}
                                aria-hidden="true"
                            />
                        ) : (
                            <WifiOff
                                size={14}
                                aria-hidden="true"
                            />
                        )}

                        {isRealtimeConnected
                            ? 'Live updates'
                            : 'Periodic updates'}
                    </span>

                    <button
                        type="button"
                        className="ink-notifications__refresh"
                        aria-label="Refresh notifications"
                        disabled={
                            isRefreshing ||
                            isBusy
                        }
                        onClick={onRefresh}
                    >
                        <RefreshCw
                            size={16}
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
