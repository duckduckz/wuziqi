import {
    Bell,
    Swords,
    UserRoundPlus,
} from 'lucide-react';

interface NotificationsSummaryProps {
    unreadCount?: number;
    pendingFriendRequests?: number;
    pendingGameInvites?: number;
}

export function NotificationsSummary({
    unreadCount,
    pendingFriendRequests,
    pendingGameInvites,
}: NotificationsSummaryProps) {
    return (
        <ul
            className="ink-notifications__summary"
            aria-label="Notification summary"
        >
            <li className="ink-notifications__summary-item">
                <span
                    className="ink-notifications__summary-icon"
                    aria-hidden="true"
                >
                    <Bell
                        size={25}
                        strokeWidth={1.5}
                    />
                </span>

                <span
                    className="ink-notifications__summary-value"
                    data-unread={
                        (unreadCount ?? 0) > 0
                    }
                >
                    {unreadCount ?? '—'}
                </span>

                <span className="ink-notifications__summary-label">
                    Unread Notifications
                </span>
            </li>

            <li className="ink-notifications__summary-item">
                <span
                    className="ink-notifications__summary-icon"
                    aria-hidden="true"
                >
                    <UserRoundPlus
                        size={25}
                        strokeWidth={1.5}
                    />
                </span>

                <span className="ink-notifications__summary-value">
                    {pendingFriendRequests ?? '—'}
                </span>

                <span className="ink-notifications__summary-label">
                    Pending Friend Requests
                </span>
            </li>

            <li className="ink-notifications__summary-item">
                <span
                    className="ink-notifications__summary-icon"
                    aria-hidden="true"
                >
                    <Swords
                        size={25}
                        strokeWidth={1.5}
                    />
                </span>

                <span className="ink-notifications__summary-value">
                    {pendingGameInvites ?? '—'}
                </span>

                <span className="ink-notifications__summary-label">
                    Pending Game Invitations
                </span>
            </li>
        </ul>
    );
}