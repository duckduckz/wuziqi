import { Mail } from 'lucide-react';

export function MessagesBanner() {
    return (
        <header className="ink-messages__banner">
            <div
                className="ink-messages__banner-landscape"
                aria-hidden="true"
            />

            <img
                src="/assets/ink/decorations/plum-branch.webp"
                alt=""
                className="ink-messages__banner-blossom"
                draggable={false}
            />

            <div className="ink-messages__banner-content">
                <div className="ink-messages__banner-heading">
                    <h1 className="ink-page-title">
                        Messages
                    </h1>

                    <span
                        className="ink-messages__seal"
                        aria-hidden="true"
                    >
                        書信
                    </span>
                </div>

                <div className="ink-messages__banner-subtitle">
                    <Mail
                        size={17}
                        strokeWidth={1.5}
                        aria-hidden="true"
                    />

                    <p>
                        A quiet place for conversations.
                    </p>
                </div>
            </div>
        </header>
    );
}
