
import {
    useEffect,
    useRef,
    useState,
    type SubmitEvent,
} from 'react';

import {
    useInfiniteQuery,
    useMutation,
    useQueryClient,
} from '@tanstack/react-query';

import {
    Send,
    ChevronUp,
    MessageCircle,
} from 'lucide-react';

import { Link } from 'react-router';

import type {
    Guid,
    RoomMessage,
} from '@/types/api';

import { useAuth } from '@/features/auth/hooks/useAuth';

import { queryKeys } from '@/lib/api/queryKeys';
import { toApiError } from '@/lib/api/apiError';

import { roomMessagesApi } from '../api/roomMessagesApi';

const PAGE_SIZE = 20;
const MAX_MESSAGE_LENGTH = 1000;

interface RoomChatProps {
    roomId: Guid;
    canSend: boolean;
}

export function RoomChat({
    roomId,
    canSend,
}: RoomChatProps) {
    const queryClient = useQueryClient();
    const { user } = useAuth();

    const [draft, setDraft] =
        useState('');

    const scrollContainer =
        useRef<HTMLDivElement>(null);

    const lastNewestId =
        useRef<string | null>(null);

    const messagesQuery = useInfiniteQuery({
        queryKey: queryKeys.messages.room(
            roomId,
            {
                take: PAGE_SIZE,
            }
        ),

        initialPageParam:
            undefined as string | undefined,

        queryFn: ({ pageParam, signal }) =>
            roomMessagesApi.getMessages(
                roomId,
                {
                    before: pageParam,
                    take: PAGE_SIZE,
                },
                signal
            ),

        getNextPageParam: (lastPage) => {
            if (
                lastPage.length < PAGE_SIZE
            ) {
                return undefined;
            }

            return lastPage[
                lastPage.length - 1
            ]?.createdAt;
        },

        staleTime: 10_000,
    });

    const sendMessage = useMutation({
        mutationFn: (content: string) =>
            roomMessagesApi.sendMessage(
                roomId,
                { content }
            ),

        onSuccess: async () => {
            setDraft('');

            await queryClient.invalidateQueries({
                queryKey: [
                    'messages',
                    'room',
                    roomId,
                ],
            });
        },
    });

    
   // preserve duplicate removal between pages.
    const messageMap =
        new Map<Guid, RoomMessage>();

    for (
        const page of
        messagesQuery.data?.pages ?? []
    ) {
        for (const message of page) {
            messageMap.set(
                message.id,
                message
            );
        }
    }

    const messages = [
        ...messageMap.values(),
    ].sort((first, second) => {
        const difference =
            Date.parse(first.createdAt) -
            Date.parse(second.createdAt);

        return (
            difference ||
            first.id.localeCompare(
                second.id
            )
        );
    });

    const newestId =
        messages[messages.length - 1]?.id ??
        null;

     // Only scroll down automatically if the user is already near the bottom.

    useEffect(() => {
        const container =
            scrollContainer.current;

        if (!container || !newestId) {
            return;
        }

        const isInitialLoad =
            lastNewestId.current === null;

        const distanceFromBottom =
            container.scrollHeight -
            container.scrollTop -
            container.clientHeight;

        if (
            isInitialLoad ||
            distanceFromBottom < 120
        ) {
            container.scrollTop =
                container.scrollHeight;
        }

        lastNewestId.current =
            newestId;
    }, [newestId]);

    function handleSubmit(
        event: SubmitEvent<HTMLFormElement>
    ): void {
        event.preventDefault();

        const content =
            draft.trim();

        if (
            !canSend ||
            !content ||
            content.length >
                MAX_MESSAGE_LENGTH ||
            sendMessage.isPending
        ) {
            return;
        }

        sendMessage.mutate(content);
    }

    return (
        <section
            className="ink-room__section ink-room__chat-section"
            aria-labelledby="room-chat-heading"
        >
            <h2
                id="room-chat-heading"
                className="ink-room__section-heading"
            >
                Room Chat

                <MessageCircle
                    size={18}
                    aria-hidden="true"
                />
            </h2>

            <div className="ink-room__chat-content">
                {messagesQuery.isError && (
                    <div className="ink-room__chat-error">
                        <p
                            role="alert"
                            className="ink-room__error"
                        >
                            {toApiError(
                                messagesQuery.error
                            ).message}
                        </p>

                        <button
                            type="button"
                            className="ink-room__text-link"
                            onClick={() => {
                                void messagesQuery.refetch();
                            }}
                        >
                            Retry
                        </button>
                    </div>
                )}

                {messagesQuery.hasNextPage && (
                    <button
                        type="button"
                        className="ink-room__load-older"
                        disabled={
                            messagesQuery.isFetchingNextPage
                        }
                        onClick={() => {
                            void messagesQuery.fetchNextPage();
                        }}
                    >
                        <ChevronUp
                            size={14}
                            aria-hidden="true"
                        />

                        Load older messages
                    </button>
                )}

                <div
                    ref={scrollContainer}
                    aria-label="Room chat messages"
                    className="ink-room__chat-messages"
                >
                    {messagesQuery.isPending ? (
                        <p className="ink-room__chat-empty">
                            Loading messages...
                        </p>
                    ) : messages.length === 0 ? (
                        <p className="ink-room__chat-empty">
                            No messages yet.
                        </p>
                    ) : (
                        messages.map((message) => {
                            const isOwn =
                                message.senderUserId ===
                                user?.id;

                            return (
                                <div
                                    key={message.id}
                                    className={
                                        isOwn
                                            ? 'ink-room__chat-row ink-room__chat-row--own'
                                            : 'ink-room__chat-row'
                                    }
                                >
                                    <div
                                        className={
                                            isOwn
                                                ? 'ink-room__chat-message ink-room__chat-message--own'
                                                : 'ink-room__chat-message'
                                        }
                                    >
                                        <div className="ink-room__chat-meta">
                                            <Link
                                                to={`/players/${message.senderUserId}`}
                                                className="ink-room__chat-author"
                                            >
                                                {message.senderDisplayName ||
                                                    message.senderUsername}
                                            </Link>

                                            <time
                                                dateTime={message.createdAt}
                                                className="ink-room__chat-time"
                                            >
                                                {new Date(
                                                    message.createdAt
                                                ).toLocaleTimeString(
                                                    [],
                                                    {
                                                        hour: '2-digit',
                                                        minute: '2-digit',
                                                    }
                                                )}
                                            </time>
                                        </div>

                                        <p className="ink-room__chat-text">
                                            {message.content}
                                        </p>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>

                {sendMessage.isError && (
                    <p
                        role="alert"
                        className="ink-room__error"
                    >
                        {toApiError(
                            sendMessage.error
                        ).message}
                    </p>
                )}

                <form
                    onSubmit={handleSubmit}
                    className="ink-room__chat-form"
                >
                    <label
                        htmlFor="room-chat-input"
                        className="sr-only"
                    >
                        Room chat message
                    </label>

                    <textarea
                        id="room-chat-input"
                        value={draft}
                        onChange={(event) => {
                            setDraft(
                                event.target.value
                            );
                        }}
                        maxLength={
                            MAX_MESSAGE_LENGTH
                        }
                        rows={2}
                        disabled={
                            !canSend ||
                            sendMessage.isPending
                        }
                        placeholder={
                            canSend
                                ? 'Type a message...'
                                : 'Room chat is closed'
                        }
                        className="ink-room__chat-input"
                    />

                    <button
                        type="submit"
                        className="ink-room__chat-send"
                        disabled={
                            !canSend ||
                            !draft.trim() ||
                            sendMessage.isPending
                        }
                        aria-label="Send room message"
                        aria-busy={
                            sendMessage.isPending
                        }
                    >
                        <Send
                            size={18}
                            aria-hidden="true"
                        />
                    </button>
                </form>
            </div>
        </section>
    );
}
