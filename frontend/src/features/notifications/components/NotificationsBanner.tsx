export function NotificationsBanner() {
    return (
        <header className="ink-notifications__banner">
            <div
                className="ink-notifications__banner-landscape"
                aria-hidden="true"
            />

            <img
                src="/assets/ink/decorations/plum-branch.webp"
                alt=""
                className="ink-notifications__banner-blossom"
                draggable={false}
            />

            <div className="ink-notifications__banner-content">
                <h1 className="ink-page-title">
                    Notifications
                </h1>

                <span
                    className="ink-notifications__seal"
                    aria-hidden="true"
                >
                    通知
                </span>
            </div>
        </header>
    );
}