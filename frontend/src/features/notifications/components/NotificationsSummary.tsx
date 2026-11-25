import { Bell, Swords, UserRoundPlus } from 'lucide-react';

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
        <section
            className="ink-notifications__summary"
            aria-label="Notification summary"
        >
            <article className="ink-notifications__summary-card">
                <div className="ink-notifications__summary-icon">
                    <Bell
                        size={23}
                        strokeWidth={1.5}
                        aria-hidden="true"
                    />
                </div>

                <div>
                    <p
                        className="ink-notifications__summary-value"
                        data-unread={
                            (unreadCount ?? 0) > 0
                        }
                    >
                        {unreadCount ?? '—'}
                    </p>

                    <h2>
                        Unread Notifications
                    </h2>
                </div>
            </article>

            <article className="ink-notifications__summary-card">
                <div className="ink-notifications__summary-icon">
                    <UserRoundPlus
                        size={23}
                        strokeWidth={1.5}
                        aria-hidden="true"
                    />
                </div>

                <div>
                    <p className="ink-notifications__summary-value">
                        {pendingFriendRequests ?? '—'}
                    </p>

                    <h2>
                        Pending Friend Requests
                    </h2>
                </div>
            </article>

            <article className="ink-notifications__summary-card">
                <div className="ink-notifications__summary-icon">
                    <Swords
                        size={23}
                        strokeWidth={1.5}
                        aria-hidden="true"
                    />
                </div>

                <div>
                    <p className="ink-notifications__summary-value">
                        {pendingGameInvites ?? '—'}
                    </p>

                    <h2>
                        Pending Game Invitations
                    </h2>
                </div>
            </article>
        </section>
    );
}