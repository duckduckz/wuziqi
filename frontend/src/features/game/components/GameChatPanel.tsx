import { useEffect, useRef, useState, type SubmitEvent } from 'react';
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Send, ChevronUp } from 'lucide-react';
import { Link } from 'react-router';

import { Button, Panel } from '@/components/ui';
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

    const [draft, setDraft] = useState('');

    const scrollContainer = useRef<HTMLDivElement>(null);
    const lastNewestId = useRef<string | null>(null);

    const messagesQuery = useInfiniteQuery({
        queryKey: queryKeys.messages.game(gameId, {
            take: PAGE_SIZE,
        }),

        initialPageParam: undefined as string | undefined,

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

            return lastPage[lastPage.length - 1]?.createdAt;
        },

        enabled: canRead,
        staleTime: 5_000,

        // spectator  need a moment to join game group before chat access succeeds.
        retry: (failureCount, reason) => {
            return (
                isSpectator &&
                toApiError(reason).status === 403 &&
                failureCount < 3
            );
        },
    });

    const sendMessage = useMutation({
        mutationFn: (content: string) =>
            gameChatApi.sendMessage(gameId, {
                content,
            }),

        onSuccess: async () => {
            setDraft('');

            await queryClient.invalidateQueries({
                queryKey: ['messages', 'game', gameId],
            });
        },
    });

    const messageMap = new Map<Guid, GameMessage>();

    for (const page of messagesQuery.data?.pages ?? []) {
        for (const message of page) {
            messageMap.set(message.id, message);
        }
    }

    const messages = [...messageMap.values()].sort(
        (first, second) => {
            const difference =
                Date.parse(first.createdAt) -
                Date.parse(second.createdAt);

            return (
                difference ||
                first.id.localeCompare(second.id)
            );
        }
    );

    const newestId = messages[messages.length - 1]?.id ?? null;

    useEffect(() => {
        const element = scrollContainer.current;

        if (!element || !newestId) {
            return;
        }

        const initialLoad = lastNewestId.current === null;

        const distance =
            element.scrollHeight -
            element.scrollTop -
            element.clientHeight;

        if (initialLoad || distance < 100) {
            element.scrollTop = element.scrollHeight;
        }

        lastNewestId.current = newestId;
    }, [newestId]);

    function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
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
        <Panel title="Game Chat">
            <div className="space-y-3">
                {!canRead && (
                    <p className="text-sm text-slate-400">
                        Chat is not available in this viewing mode.
                    </p>
                )}

                {canRead && messagesQuery.isPending && (
                    <p className="text-sm text-slate-400">
                        Loading game chat...
                    </p>
                )}

                {canRead && messagesQuery.isError && (
                    <div className="space-y-2">
                        <p role="alert" className="text-sm text-rose-300">
                            {toApiError(messagesQuery.error).message}
                        </p>

                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                                void messagesQuery.refetch();
                            }}
                        >
                            Retry
                        </Button>
                    </div>
                )}

                {canRead && messagesQuery.hasNextPage && (
                    <Button
                        variant="outline"
                        size="sm"
                        disabled={messagesQuery.isFetchingNextPage}
                        onClick={() => {
                            void messagesQuery.fetchNextPage();
                        }}
                    >
                        <ChevronUp size={14} />
                        Load older messages
                    </Button>
                )}

                {canRead && (
                    <div
                        ref={scrollContainer}
                        aria-label="Game chat messages"
                        className="
                            h-64 space-y-3 overflow-y-auto
                            rounded-xl border border-white/10
                            bg-[#07162e]/75 p-3
                        "
                    >
                        {messages.length === 0 &&
                            !messagesQuery.isPending &&
                            !messagesQuery.isError && (
                                <p className="py-8 text-center text-sm text-slate-400">
                                    No messages yet.
                                </p>
                            )}

                        {messages.map((message) => {
                            const isOwn =
                                message.senderUserId === user?.id;

                            return (
                                <div
                                    key={message.id}
                                    className={
                                        isOwn
                                            ? 'flex justify-end'
                                            : 'flex justify-start'
                                    }
                                >
                                    <div
                                        className={`
                                            max-w-[95%] rounded-xl
                                            border px-3 py-2
                                            ${
                                                isOwn
                                                    ? 'border-cyan-400/30 bg-cyan-500/15'
                                                    : 'border-white/10 bg-slate-800/70'
                                            }
                                        `}
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <Link
                                                to={`/players/${message.senderUserId}`}
                                                className="text-xs font-bold text-cyan-200 hover:underline"
                                            >
                                                {message.senderDisplayName ||
                                                    message.senderUsername}
                                            </Link>

                                            <time
                                                dateTime={message.createdAt}
                                                className="text-[10px] text-slate-400"
                                            >
                                                {new Date(message.createdAt).toLocaleTimeString(
                                                    [],
                                                    {
                                                        hour: '2-digit',
                                                        minute: '2-digit',
                                                    }
                                                )}
                                            </time>
                                        </div>

                                        <p className="mt-1 whitespace-pre-wrap break-words text-sm text-white">
                                            {message.content}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {sendMessage.isError && (
                    <p role="alert" className="text-xs text-rose-300">
                        {toApiError(sendMessage.error).message}
                    </p>
                )}

                {canRead && (
                    <form
                        onSubmit={handleSubmit}
                        className="flex items-end gap-2"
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
                                setDraft(event.target.value);
                            }}
                            maxLength={MAX_MESSAGE_LENGTH}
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
                            className="
                                min-h-11 flex-1 resize-none
                                rounded-xl border border-cyan-400/25
                                bg-slate-950/70 p-3
                                text-sm text-white outline-none
                                focus:border-cyan-300
                            "
                        />

                        <Button
                            type="submit"
                            size="sm"
                            disabled={!canSend || !draft.trim()}
                            isLoading={sendMessage.isPending}
                            aria-label="Send game message"
                        >
                            <Send size={17} />
                        </Button>
                    </form>
                )}
            </div>
        </Panel>
    );
}