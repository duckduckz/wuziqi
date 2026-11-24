import { useState } from 'react';

import { Link, NavLink } from 'react-router';

import {
    ChevronLeft,
    ChevronRight,
    MessageCircle,
    RefreshCw,
    Search,
} from 'lucide-react';

import { Avatar } from '@/components/ui';
import type { Conversation } from '@/types/api';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { toApiError } from '@/lib/api/apiError';
import { useConversations } from '../hooks/useConversations';

const PAGE_SIZE = 15;

function getConversationName(
    conversation: Conversation
): string {
    return (
        conversation.otherDisplayName?.trim() ||
        conversation.otherUsername?.trim() ||
        'Unknown player'
    );
}

function formatConversationTime(
    value: string | null
): string {
    if (!value) {
        return '';
    }

    const date = new Date(value);
    const today = new Date();

    const isToday =
        date.toDateString() ===
        today.toDateString();

    if (isToday) {
        return date.toLocaleTimeString(
            [],
            {
                hour: '2-digit',
                minute: '2-digit',
            }
        );
    }

    return date.toLocaleDateString(
        [],
        {
            month: 'short',
            day: 'numeric',
        }
    );
}

interface ConversationSidebarProps {
    activeConversationId?: string;
}

export function ConversationSidebar({
    activeConversationId,
}: ConversationSidebarProps) {
    const { user } = useAuth();

    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');

    const conversationsQuery =
        useConversations({
            page,
            pageSize: PAGE_SIZE,
        });

    const conversations =
        conversationsQuery.data?.items ?? [];

    const normalizedSearch =
        search.trim().toLowerCase();

    const visibleConversations =
        conversations.filter(conversation => {
            if (!normalizedSearch) {
                return true;
            }

            return [
                conversation.otherDisplayName,
                conversation.otherUsername,
                conversation.lastMessagePreview,
            ].some(value =>
                value
                    ?.toLowerCase()
                    .includes(normalizedSearch)
            );
        });

    const totalPages = Math.max(
        1,
        conversationsQuery.data?.totalPages ?? 1
    );

    return (
        <aside
            className="ink-messages__sidebar"
            aria-label="Conversations"
        >
            {/* sidebar heading */}

            <div className="ink-messages__sidebar-header">
                <div className="ink-messages__section-heading">
                    <h2>Conversations</h2>

                    <button
                        type="button"
                        className="ink-messages__icon-button"
                        aria-label="Refresh conversations"
                        title="Refresh conversations"
                        disabled={conversationsQuery.isFetching}
                        onClick={() => {
                            void conversationsQuery.refetch();
                        }}
                    >
                        <RefreshCw
                            size={16}
                            aria-hidden="true"
                            className={
                                conversationsQuery.isFetching
                                    ? 'animate-spin'
                                    : undefined
                            }
                        />
                    </button>
                </div>

                <label className="ink-messages__search">
                    <Search
                        size={17}
                        aria-hidden="true"
                    />

                    <input
                        type="search"
                        value={search}
                        onChange={(event) => {
                            setSearch(event.target.value);
                        }}
                        aria-label="Filter conversations on this page"
                        placeholder="Search this page..."
                    />
                </label>
            </div>

            {/* conversation list */}

            <div className="ink-messages__conversation-list">
                {conversationsQuery.isPending ? (
                    <p
                        role="status"
                        className="ink-messages__empty"
                    >
                        Loading conversations...
                    </p>
                ) : conversationsQuery.isError &&
                    !conversationsQuery.data ? (
                    <div
                        role="alert"
                        className="ink-messages__empty"
                    >
                        <p>
                            {toApiError(
                                conversationsQuery.error
                            ).message}
                        </p>

                        <button
                            type="button"
                            className="ink-messages__outline-button"
                            onClick={() => {
                                void conversationsQuery.refetch();
                            }}
                        >
                            Try again
                        </button>
                    </div>
                ) : conversations.length === 0 ? (
                    <div className="ink-messages__empty">
                        <MessageCircle
                            size={36}
                            strokeWidth={1.3}
                            aria-hidden="true"
                        />

                        <h3>No conversations yet</h3>

                        <p>
                            Start chatting with a player
                            from the Lobby or Friends page.
                        </p>

                        <Link
                            to="/lobby"
                            className="ink-messages__outline-button"
                        >
                            Find players
                        </Link>
                    </div>
                ) : visibleConversations.length === 0 ? (
                    <p className="ink-messages__empty">
                        No matching conversations
                        on this page.
                    </p>
                ) : (
                    <nav aria-label="Private conversation list">
                        {visibleConversations.map(conversation => {
                            const name =
                                getConversationName(conversation);

                            const isActive =
                                conversation.conversationId ===
                                activeConversationId;

                            const hasUnread =
                                conversation.unreadCount > 0;

                            const isOwnLastMessage =
                                conversation.lastMessageSenderUserId ===
                                user?.id;

                            const preview =
                                conversation.lastMessagePreview?.trim() ||
                                'No messages yet';

                            return (
                                <NavLink
                                    key={conversation.conversationId}
                                    to={`/messages/${conversation.conversationId}`}
                                    end
                                    className="ink-messages__conversation"
                                    data-active={isActive}
                                    data-unread={hasUnread}
                                >
                                    <Avatar
                                        name={name}
                                        src={
                                            conversation.otherAvatarUrl ||
                                            undefined
                                        }
                                        size="md"
                                    />

                                    <div className="ink-messages__conversation-main">
                                        <div className="ink-messages__conversation-top">
                                            <span
                                                className="ink-messages__conversation-name"
                                                title={name}
                                            >
                                                {name}
                                            </span>

                                            <time
                                                className="ink-messages__conversation-time"
                                                dateTime={
                                                    conversation.lastMessageAt ??
                                                    undefined
                                                }
                                            >
                                                {formatConversationTime(
                                                    conversation.lastMessageAt
                                                )}
                                            </time>
                                        </div>

                                        <div className="ink-messages__conversation-bottom">
                                            <span className="ink-messages__conversation-preview">
                                                {isOwnLastMessage &&
                                                    conversation.lastMessagePreview
                                                    ? 'You: '
                                                    : ''}

                                                {preview}
                                            </span>

                                            {hasUnread && (
                                                <span
                                                    className="ink-messages__unread"
                                                    aria-label={
                                                        `${conversation.unreadCount} unread messages`
                                                    }
                                                >
                                                    {conversation.unreadCount > 99
                                                        ? '99+'
                                                        : conversation.unreadCount}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </NavLink>
                            );
                        })}
                    </nav>
                )}

                {conversationsQuery.isRefetchError && (
                    <p
                        role="alert"
                        className="ink-messages__error"
                    >
                        Unable to refresh conversations.
                        Existing conversations are still shown.
                    </p>
                )}
            </div>

            {/* pagination */}

            <footer className="ink-messages__pagination">
                <button
                    type="button"
                    className="ink-messages__icon-button"
                    aria-label="Previous conversation page"
                    disabled={
                        page <= 1 ||
                        conversationsQuery.isFetching
                    }
                    onClick={() => {
                        setPage(previous =>
                            Math.max(1, previous - 1)
                        );
                    }}
                >
                    <ChevronLeft
                        size={19}
                        aria-hidden="true"
                    />
                </button>

                <span>
                    {page} / {totalPages}
                </span>

                <button
                    type="button"
                    className="ink-messages__icon-button"
                    aria-label="Next conversation page"
                    disabled={
                        page >= totalPages ||
                        conversationsQuery.isFetching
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
                    <ChevronRight
                        size={19}
                        aria-hidden="true"
                    />
                </button>
            </footer>
        </aside>
    );
}
