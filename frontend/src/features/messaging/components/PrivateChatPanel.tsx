import {
    Fragment,
    useId,
    useLayoutEffect,
    useRef,
    useState,
    type SubmitEvent,
} from 'react';

import { Link } from 'react-router';

import {
    Ban,
    ChevronUp,
    LoaderCircle,
    MessageCircle,
    RefreshCw,
    Send,
    Wifi,
    WifiOff,
} from 'lucide-react';

import { Avatar } from '@/components/ui';

import type { Guid } from '@/types/api';

import { toApiError } from '@/lib/api/apiError';

import {
    PRIVATE_MESSAGE_MAX_LENGTH,
    usePrivateConversation,
} from '../hooks/usePrivateConversation';

import {
    PrivateMessageBubble,
} from './PrivateMessageBubble';

interface PrivateChatPanelProps {
    conversationId: Guid;
    variant?: 'page' | 'dialog';
}

function getDateKey(
    value: string
): string {
    return new Date(value).toDateString();
}

function formatDateLabel(
    value: string
): string {
    const date = new Date(value);
    const today = new Date();

    const yesterday = new Date();

    yesterday.setDate(
        yesterday.getDate() - 1
    );

    if (
        date.toDateString() ===
        today.toDateString()
    ) {
        return 'Today';
    }

    if (
        date.toDateString() ===
        yesterday.toDateString()
    ) {
        return 'Yesterday';
    }

    return date.toLocaleDateString(
        [],
        {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        }
    );
}

function isAccessDenied(
    error: unknown
): boolean {
    const status =
        toApiError(error).status;

    return (
        status === 401 ||
        status === 403 ||
        status === 404
    );
}

export function PrivateChatPanel({
    conversationId,
    variant = 'page',
}: PrivateChatPanelProps) {
    const inputId = useId();

    const {
        userId,
        conversation,
        conversationQuery,
        historyQuery,
        messages,
        sendMessage,
        markRead,
        retryMarkRead,
        isRealtimeConnected,
        isBlocked,
    } = usePrivateConversation(
        conversationId
    );

    const [draft, setDraft] =
        useState('');

    const scrollRef =
        useRef<HTMLDivElement>(null);

    const shouldScrollToBottom =
        useRef(true);

    const previousScrollPosition =
        useRef<{
            height: number;
            top: number;
        } | null>(null);

    const newestMessageId =
        messages[messages.length - 1]?.id;

    const oldestMessageId =
        messages[0]?.id;

    const playerName =
        conversation?.otherDisplayName?.trim() ||
        conversation?.otherUsername?.trim() ||
        'Private conversation';

    const isLoading =
        conversationQuery.isPending ||
        (
            conversationQuery.isSuccess &&
            historyQuery.isPending
        );

    const accessDenied =
        (
            conversationQuery.isError &&
            isAccessDenied(conversationQuery.error)
        ) ||
        (
            historyQuery.isError &&
            isAccessDenied(historyQuery.error)
        );

    const canSend =
        Boolean(userId) &&
        Boolean(conversation) &&
        conversationQuery.isSuccess &&
        historyQuery.isSuccess &&
        !isBlocked &&
        !accessDenied &&
        !sendMessage.isPending;

    const trimmedDraft =
        draft.trim();

    // Scroll behavior:
    // - New messages follow the bottom when appropriate.
    // - Loading older messages preserves the reading position.

    useLayoutEffect(() => {
        const container =
            scrollRef.current;

        if (!container) {
            return;
        }

        const previous =
            previousScrollPosition.current;

        if (previous) {
            container.scrollTop =
                previous.top +
                container.scrollHeight -
                previous.height;

            previousScrollPosition.current =
                null;

            return;
        }

        if (shouldScrollToBottom.current) {
            container.scrollTop =
                container.scrollHeight;
        }
    }, [
        newestMessageId,
        oldestMessageId,
        messages.length,
        isLoading,
    ]);

    function handleScroll(): void {
        const container =
            scrollRef.current;

        if (!container) {
            return;
        }

        const distanceFromBottom =
            container.scrollHeight -
            container.scrollTop -
            container.clientHeight;

        shouldScrollToBottom.current =
            distanceFromBottom < 120;
    }

    async function handleLoadOlder(): Promise<void> {
        if (
            !historyQuery.hasNextPage ||
            historyQuery.isFetching
        ) {
            return;
        }

        const container =
            scrollRef.current;

        if (container) {
            previousScrollPosition.current = {
                height: container.scrollHeight,
                top: container.scrollTop,
            };
        }

        try {
            const result =
                await historyQuery.fetchNextPage();

            if (
                result.isFetchNextPageError ||
                result.data?.pages[
                    result.data.pages.length - 1
                ]?.length === 0
            ) {
                previousScrollPosition.current =
                    null;
            }
        } catch {
            previousScrollPosition.current =
                null;
        }
    }

    async function handleSubmit(
        event: SubmitEvent<HTMLFormElement>
    ): Promise<void> {
        event.preventDefault();

        if (
            !canSend ||
            !trimmedDraft ||
            trimmedDraft.length >
                PRIVATE_MESSAGE_MAX_LENGTH
        ) {
            return;
        }

        shouldScrollToBottom.current =
            true;

        try {
            await sendMessage.mutateAsync(
                trimmedDraft
            );

            setDraft('');
        } catch {
            // Keep the draft when sending fails.
            // The mutation exposes the error to the UI.
        }
    }

    function refreshConversation(): void {
        void conversationQuery.refetch();

        if (conversationQuery.isSuccess) {
            void historyQuery.refetch();
        }
    }

    if (
        accessDenied ||
        (
            conversationQuery.isError &&
            !conversation
        )
    ) {
        const error =
            conversationQuery.error ??
            historyQuery.error;

        return (
            <section
                className="ink-messages__chat"
                data-variant={variant}
            >
                <div
                    role="alert"
                    className="ink-messages__empty"
                >
                    <MessageCircle
                        size={40}
                        strokeWidth={1.3}
                        aria-hidden="true"
                    />

                    <h3>Conversation unavailable</h3>

                    <p>
                        {toApiError(error).message}
                    </p>

                    <button
                        type="button"
                        className="ink-messages__outline-button"
                        onClick={refreshConversation}
                    >
                        Try again
                    </button>

                    {variant === 'page' && (
                        <Link
                            to="/messages"
                            className="ink-messages__text-link"
                        >
                            Return to conversations
                        </Link>
                    )}
                </div>
            </section>
        );
    }

    return (
        <section
            className="ink-messages__chat"
            data-variant={variant}
            aria-label={`Conversation with ${playerName}`}
        >
            {/* Conversation header */}

            <header className="ink-messages__chat-header">
                <Avatar
                    name={playerName}
                    src={
                        conversation?.otherAvatarUrl ||
                        undefined
                    }
                    size="md"
                />

                <div className="ink-messages__chat-heading">
                    {conversation ? (
                        <Link
                            to={
                                `/players/${conversation.otherUserId}`
                            }
                            className="ink-messages__chat-name"
                        >
                            {playerName}
                        </Link>
                    ) : (
                        <h2 className="ink-messages__chat-name">
                            {playerName}
                        </h2>
                    )}

                    <div
                        className="ink-messages__connection"
                        data-connected={
                            isRealtimeConnected
                        }
                        title={
                            isRealtimeConnected
                                ? 'Realtime updates connected'
                                : 'Realtime unavailable; using periodic refresh'
                        }
                    >
                        {isRealtimeConnected ? (
                            <Wifi
                                size={13}
                                aria-hidden="true"
                            />
                        ) : (
                            <WifiOff
                                size={13}
                                aria-hidden="true"
                            />
                        )}

                        <span>
                            {isRealtimeConnected
                                ? 'Live updates'
                                : 'Periodic updates'}
                        </span>
                    </div>
                </div>

                <button
                    type="button"
                    className="ink-messages__icon-button"
                    aria-label="Refresh messages"
                    title="Refresh messages"
                    disabled={
                        conversationQuery.isFetching ||
                        historyQuery.isFetching
                    }
                    onClick={refreshConversation}
                >
                    <RefreshCw
                        size={18}
                        aria-hidden="true"
                        className={
                            conversationQuery.isFetching ||
                            historyQuery.isFetching
                                ? 'animate-spin'
                                : undefined
                        }
                    />
                </button>
            </header>

            {/* Blocked conversation */}

            {isBlocked && (
                <div
                    className="ink-messages__notice"
                    role="status"
                >
                    <Ban
                        size={18}
                        aria-hidden="true"
                    />

                    <p>
                        Private messaging is unavailable
                        because of a block between these
                        accounts. Previous messages
                        remain visible.
                    </p>
                </div>
            )}

            {/* Message history */}

            <div
                ref={scrollRef}
                className="ink-messages__history"
                role="log"
                aria-label="Message history"
                aria-live="polite"
                aria-relevant="additions text"
                onScroll={handleScroll}
            >
                {isLoading ? (
                    <div
                        className="ink-messages__empty"
                        role="status"
                    >
                        <LoaderCircle
                            size={30}
                            className="animate-spin"
                            aria-hidden="true"
                        />

                        <p>Loading messages...</p>
                    </div>
                ) : historyQuery.isError &&
                    !historyQuery.data ? (
                    <div
                        className="ink-messages__empty"
                        role="alert"
                    >
                        <p>
                            {toApiError(
                                historyQuery.error
                            ).message}
                        </p>

                        <button
                            type="button"
                            className="ink-messages__outline-button"
                            onClick={() => {
                                void historyQuery.refetch();
                            }}
                        >
                            Try again
                        </button>
                    </div>
                ) : messages.length === 0 ? (
                    <div className="ink-messages__empty">
                        <MessageCircle
                            size={46}
                            strokeWidth={1.2}
                            aria-hidden="true"
                        />

                        <h3>No messages yet</h3>

                        <p>
                            {isBlocked
                                ? 'Messaging is unavailable.'
                                : `Say hello to ${playerName}.`}
                        </p>
                    </div>
                ) : (
                    <>
                        {historyQuery.hasNextPage && (
                            <div className="ink-messages__load-older">
                                <button
                                    type="button"
                                    className="ink-messages__outline-button"
                                    disabled={
                                        historyQuery.isFetching
                                    }
                                    onClick={() => {
                                        void handleLoadOlder();
                                    }}
                                >
                                    {historyQuery.isFetchingNextPage ? (
                                        <LoaderCircle
                                            size={15}
                                            className="animate-spin"
                                            aria-hidden="true"
                                        />
                                    ) : (
                                        <ChevronUp
                                            size={15}
                                            aria-hidden="true"
                                        />
                                    )}

                                    {historyQuery.isFetchingNextPage
                                        ? 'Loading...'
                                        : 'Load older messages'}
                                </button>
                            </div>
                        )}

                        {messages.map((message, index) => {
                            const previousMessage =
                                messages[index - 1];

                            const showDate =
                                !previousMessage ||
                                getDateKey(
                                    previousMessage.createdAt
                                ) !== getDateKey(
                                    message.createdAt
                                );

                            return (
                                <Fragment key={message.id}>
                                    {showDate && (
                                        <div className="ink-messages__date">
                                            <span>
                                                {formatDateLabel(
                                                    message.createdAt
                                                )}
                                            </span>
                                        </div>
                                    )}

                                    <PrivateMessageBubble
                                        message={message}
                                        currentUserId={userId}
                                    />
                                </Fragment>
                            );
                        })}
                    </>
                )}
            </div>

            {/* Error feedback */}

            {historyQuery.isRefetchError && (
                <p
                    role="alert"
                    className="ink-messages__error"
                >
                    Unable to refresh messages.
                    Existing messages are still displayed.
                </p>
            )}

            {conversationQuery.isRefetchError && (
                <p
                    role="alert"
                    className="ink-messages__error"
                >
                    Unable to refresh conversation details.
                </p>
            )}

            {sendMessage.isError && (
                <p
                    role="alert"
                    className="ink-messages__error"
                >
                    {toApiError(
                        sendMessage.error
                    ).message}

                    {toApiError(
                        sendMessage.error
                    ).status === null && (
                        <>
                            {' '}Check the conversation
                            before sending again.
                        </>
                    )}
                </p>
            )}

            {markRead.isError && (
                <div className="ink-messages__error">
                    <p role="alert">
                        Unable to mark messages as read.
                    </p>

                    <button
                        type="button"
                        className="ink-messages__text-link"
                        disabled={markRead.isPending}
                        onClick={retryMarkRead}
                    >
                        Try again
                    </button>
                </div>
            )}

            {/* Message composer */}

            <footer className="ink-messages__composer-area">
                <form
                    className="ink-messages__composer"
                    onSubmit={handleSubmit}
                >
                    <label
                        htmlFor={inputId}
                        className="sr-only"
                    >
                        Private message
                    </label>

                    <textarea
                        id={inputId}
                        className="ink-messages__input"
                        value={draft}
                        rows={2}
                        maxLength={
                            PRIVATE_MESSAGE_MAX_LENGTH
                        }
                        disabled={!canSend}
                        placeholder={
                            isBlocked
                                ? 'Messaging is unavailable.'
                                : 'Write a private message...'
                        }
                        onChange={(event) => {
                            setDraft(
                                event.target.value
                            );

                            if (sendMessage.isError) {
                                sendMessage.reset();
                            }
                        }}
                    />

                    <button
                        type="submit"
                        className="ink-messages__send"
                        aria-label="Send private message"
                        aria-busy={
                            sendMessage.isPending
                        }
                        disabled={
                            !canSend ||
                            !trimmedDraft ||
                            trimmedDraft.length >
                                PRIVATE_MESSAGE_MAX_LENGTH
                        }
                    >
                        {sendMessage.isPending ? (
                            <LoaderCircle
                                size={20}
                                className="animate-spin"
                                aria-hidden="true"
                            />
                        ) : (
                            <Send
                                size={20}
                                aria-hidden="true"
                            />
                        )}

                        <span>
                            {sendMessage.isPending
                                ? 'Sending...'
                                : 'Send'}
                        </span>
                    </button>
                </form>

                <div className="ink-messages__composer-footer">
                    {/* <span>
                        Private conversation
                    </span> */}

                    <span>
                        {draft.length}/
                        {PRIVATE_MESSAGE_MAX_LENGTH}
                    </span>
                </div>
            </footer>
        </section>
    );
}
