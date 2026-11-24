import { Link, useParams } from 'react-router';

import {
    ArrowLeft,
    Mail,
    MessageCircle,
} from 'lucide-react';

import { MessagesBanner } from '../components/MessagesBanner';
import { ConversationSidebar } from '../components/ConversationSidebar';
import { PrivateChatPanel } from '../components/PrivateChatPanel';

export function MessagesPage() {
    const { conversationId } =
        useParams<{
            conversationId: string;
        }>();

    return (
        <div
            className="ink-ui ink-messages"
            data-ink-theme="light"
        >
            {/* Chinese ink page banner */}

            <MessagesBanner />

            {/* Mobile navigation */}

            {conversationId && (
                <Link
                    to="/messages"
                    className="ink-messages__back"
                >
                    <ArrowLeft
                        size={17}
                        aria-hidden="true"
                    />

                    All conversations
                </Link>
            )}

            {/* Main messaging layout */}

            <div
                className="ink-messages__layout"
                data-has-conversation={
                    Boolean(conversationId)
                }
            >
                {/* Left: conversation list */}

                <ConversationSidebar
                    activeConversationId={
                        conversationId
                    }
                />

                {/* Right: selected conversation */}

                {conversationId ? (
                    <PrivateChatPanel
                        key={conversationId}
                        conversationId={conversationId}
                        variant="page"
                    />
                ) : (
                    <section
                        className="
                            ink-messages__chat
                            ink-messages__welcome
                        "
                        aria-label="Select a conversation"
                    >
                        <div className="ink-messages__welcome-art">
                            <img
                                src="/assets/ink/decorations/mountain-silhouette.webp"
                                alt=""
                                draggable={false}
                            />

                            <div className="ink-messages__welcome-icon">
                                <Mail
                                    size={46}
                                    strokeWidth={1.2}
                                    aria-hidden="true"
                                />
                            </div>
                        </div>

                        <div className="ink-messages__welcome-content">
                            <h2>
                                Your Conversations
                            </h2>

                            <p>
                                Select a conversation
                                from the list to read
                                and reply to your messages.
                            </p>

                            <span
                                className="ink-messages__welcome-divider"
                                aria-hidden="true"
                            />

                            <Link
                                to="/lobby"
                                className="ink-messages__outline-button"
                            >
                                <MessageCircle
                                    size={17}
                                    aria-hidden="true"
                                />

                                Find players
                            </Link>
                        </div>
                    </section>
                )}
            </div>
        </div>
    );
}
