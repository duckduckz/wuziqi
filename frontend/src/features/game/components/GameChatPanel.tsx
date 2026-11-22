import { useEffect, useRef, useState, type SubmitEvent } from 'react';
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { ChevronUp, Send } from 'lucide-react';

import { Link } from 'react-router';

import { InkSectionTitle } from '@/components/ui';

import type { GameMessage, Guid } from '@/types/api';

import { useAuth } from '@/features/auth/hooks/useAuth';

import { queryKeys } from '@/lib/api/queryKeys';
import { toApiError } from '@/lib/api/apiError';

import { gameChatApi } from '../api/gameChatApi';

const PAGE_SIZE = 20;
const MAX_MESSAGE_LENGTH = 1000;

interface GameChatPanelProps {
    gameId: Guid;
    canRead: boolean;
    canSend: boolean;
    isSpectator: boolean;
}

export function GameChatPanel({
    gameId,
    canRead,
    canSend,
    isSpectator,
}: GameChatPanelProps) {
    const queryClient = useQueryClient();
    const { user } = useAuth();

    const [draft, setDraft] =
        useState('');

    const scrollContainer =
        useRef<HTMLDivElement>(null);

    const lastNewestId =
        useRef<string | null>(null);

    /*
     * Preserve existing cursor pagination.
     */
    const messagesQuery = useInfiniteQuery({
        queryKey: queryKeys.messages.game(
            gameId,
            {
                take: PAGE_SIZE,
            }
        ),

        initialPageParam:
            undefined as string | undefined,

        queryFn: ({ pageParam, signal }) =>
            gameChatApi.getMessages(
                gameId,
                {
                    before: pageParam,
                    take: PAGE_SIZE,
                },
                signal
            ),

        getNextPageParam: (lastPage) => {
            if (lastPage.length < PAGE_SIZE) {
                return undefined;
            }

            return lastPage[
                lastPage.length - 1
            ]?.createdAt;
        },

        enabled: canRead,
        staleTime: 5_000,

        /*
         * Spectators may need a moment to join
         * the game group before chat is readable.
         */
        retry: (failureCount, reason) => {
            return (
                isSpectator &&
                toApiError(reason).status === 403 &&
                failureCount < 3
            );
        },
    });

    /*
     * Preserve existing message send and
     * cache invalidation.
     */
    const sendMessage = useMutation({
        mutationFn: (content: string) =>
            gameChatApi.sendMessage(
                gameId,
                {
                    content,
                }
            ),

        onSuccess: async () => {
            setDraft('');

            await queryClient.invalidateQueries({
                queryKey: [
                    'messages',
                    'game',
                    gameId,
                ],
            });
        },
    });

    /*
     * Remove duplicate messages across pages.
     */
    const messageMap =
        new Map<Guid, GameMessage>();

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

    /*
     * Always display messages chronologically.
     */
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

    /*
     * Preserve smart auto-scroll behavior.
     * Do not interrupt users reading older messages.
     */
    useEffect(() => {
        const element =
            scrollContainer.current;

        if (!element || !newestId) {
            return;
        }

        const initialLoad =
            lastNewestId.current === null;

        const distance =
            element.scrollHeight -
            element.scrollTop -
            element.clientHeight;

        if (
            initialLoad ||
            distance < 100
        ) {
            element.scrollTop =
                element.scrollHeight;
        }

        lastNewestId.current =
            newestId;
    }, [newestId]);

    function handleSubmit(
        event: SubmitEvent<HTMLFormElement>
    ): void {
        event.preventDefault();

        const content = draft.trim();

        if (
            !canSend ||
            !content ||
            content.length > MAX_MESSAGE_LENGTH ||
            sendMessage.isPending
        ) {
            return;
        }

        sendMessage.mutate(content);
    }

    return (
        <section
            className="
                ink-game__section
                ink-game__chat
            "
            aria-label="Game Chat"
        >
            <InkSectionTitle>
                Game Chat
            </InkSectionTitle>

            <div className="ink-game__chat-content">
                {!canRead && (
                    <p className="ink-game__muted">
                        Chat is not available in
                        this viewing mode.
                    </p>
                )}

                {canRead &&
                    messagesQuery.isPending && (
                    <p className="ink-game__muted">
                        Loading game chat...
                    </p>
                )}

                {canRead &&
                    messagesQuery.isError && (
                    <div className="ink-game__chat-error">
                        <p
                            role="alert"
                            className="ink-game__error"
                        >
                            {toApiError(
                                messagesQuery.error
                            ).message}
                        </p>

                        <button
                            type="button"
                            className="ink-game__text-link"
                            onClick={() => {
                                void messagesQuery.refetch();
                            }}
                        >
                            Retry
                        </button>
                    </div>
                )}

                {canRead &&
                    messagesQuery.hasNextPage && (
                    <button
                        type="button"
                        className="ink-game__text-link"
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

                {canRead && (
                    <div
                        ref={scrollContainer}
                        aria-label="Game chat messages"
                        className="ink-game__chat-messages"
                    >
                        {messages.length === 0 &&
                            !messagesQuery.isPending &&
                            !messagesQuery.isError && (
                            <p className="ink-game__empty-text">
                                No messages yet.
                            </p>
                        )}

                        {messages.map((message) => {
                            const isOwn =
                                message.senderUserId ===
                                user?.id;

                            return (
                                <div
                                    key={message.id}
                                    className="ink-game__chat-row"
                                    data-own={isOwn}
                                >
                                    <div className="ink-game__chat-message">
                                        <div className="ink-game__chat-meta">
                                            <Link
                                                to={`/players/${message.senderUserId}`}
                                                className="ink-game__chat-author"
                                            >
                                                {message.senderDisplayName ||
                                                    message.senderUsername}
                                            </Link>

                                            <time
                                                dateTime={message.createdAt}
                                                className="ink-game__chat-time"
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

                                        <p className="ink-game__chat-text">
                                            {message.content}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {sendMessage.isError && (
                    <p
                        role="alert"
                        className="ink-game__error"
                    >
                        {toApiError(
                            sendMessage.error
                        ).message}
                    </p>
                )}

                {canRead && (
                    <form
                        onSubmit={handleSubmit}
                        className="ink-game__chat-form"
                    >
                        <label
                            htmlFor="game-chat-input"
                            className="sr-only"
                        >
                            Game chat message
                        </label>

                        <textarea
                            id="game-chat-input"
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
                                    ? 'Write a message...'
                                    : 'Game chat is closed'
                            }
                            className="ink-game__chat-input"
                        />

                        <button
                            type="submit"
                            className="ink-game__chat-send"
                            disabled={
                                !canSend ||
                                !draft.trim() ||
                                sendMessage.isPending
                            }
                            aria-label="Send game message"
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
                )}
            </div>
        </section>
    );
}