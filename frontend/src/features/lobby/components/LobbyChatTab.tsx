import {
    useEffect,
    useRef,
    useState,
    type SubmitEvent,
} from 'react';

import { Send, ChevronUp } from 'lucide-react';
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router';

import { Button, ErrorState } from '@/components/ui';
import type { LobbyMessage } from '@/types/api';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { queryKeys } from '@/lib/api/queryKeys';
import { toApiError } from '@/lib/api/apiError';
import { lobbyApi } from '../api/lobbyApi';
import { useAuthStore } from '@/features/auth/store/authStore';

import { ensureGuestSession } from '@/features/auth/lib/ensureGuestSession';



const PAGE_SIZE = 20;
const MAX_MESSAGE_LENGTH = 1000;

export function LobbyChatTab() {
    const queryClient = useQueryClient();
    const { user } = useAuth();

    const [draft, setDraft] = useState('');

    const scrollContainer =
        useRef<HTMLDivElement>(null);

    const lastNewestMessageId =
        useRef<string | null>(null);


    const messagesQuery = useInfiniteQuery({
        queryKey: queryKeys.messages.lobby({
            take: PAGE_SIZE,
        }),

        initialPageParam:
            undefined as string | undefined,

        queryFn: ({ pageParam, signal }) =>
            lobbyApi.getLobbyMessages(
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

        staleTime: 10_000,

        refetchInterval: 4_000,

    });



    const sendMessage = useMutation({
        mutationFn: async (content: string) => {

            await ensureGuestSession();

            const sessionUser = useAuthStore
                .getState()
                .user;

            const isRegistered =
                sessionUser?.roles.includes('Player') ||
                sessionUser?.roles.includes('Admin');

            if (isRegistered) {
                return lobbyApi.sendLobbyMessage({
                    content,
                });
            }

            if (sessionUser?.roles.includes('Guest')) {
                return lobbyApi.sendGuestLobbyMessage({
                    content,
                });
            }

            throw new Error(
                'Unable to establish a guest session.'
            );
        },

        onSuccess: async () => {
            setDraft('');

            await queryClient.invalidateQueries({
                queryKey: ['messages', 'lobby'],
            });
        },
    });




    const uniqueMessages =
        new Map<string, LobbyMessage>();

    for (const page of messagesQuery.data?.pages ?? []) {
        for (const message of page) {
            uniqueMessages.set(
                message.id,
                message
            );
        }
    }

    const messages = [
        ...uniqueMessages.values(),
    ].sort((first, second) => {
        const dateDifference =
            Date.parse(first.createdAt) -
            Date.parse(second.createdAt);

        return (
            dateDifference ||
            first.id.localeCompare(second.id)
        );
    });

    
    // Preserve the original automatic scrolling.
   
    const newestMessageId =
        messages[messages.length - 1]?.id ?? null;

    useEffect(() => {
        const container = scrollContainer.current;

        if (!container || !newestMessageId) {
            return;
        }

        const isInitialLoad =
            lastNewestMessageId.current === null;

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

        lastNewestMessageId.current =
            newestMessageId;
    }, [newestMessageId]);

    function handleSubmit(
        event: SubmitEvent<HTMLFormElement>
    ): void {
        event.preventDefault();

        const content = draft.trim();

        if (
            content.length === 0 ||
            content.length > MAX_MESSAGE_LENGTH ||
            sendMessage.isPending
        ) {
            return;
        }

        sendMessage.mutate(content);
    }

    return (
        <div className="flex flex-col gap-3">
            {messagesQuery.isError && (
                <ErrorState
                    message={toApiError(
                        messagesQuery.error
                    ).message}
                    onRetry={() => {
                        void messagesQuery.refetch();
                    }}
                />
            )}

            {messagesQuery.hasNextPage && (
                <Button
                    variant="outline"
                    size="sm"
                    disabled={
                        messagesQuery.isFetchingNextPage
                    }
                    onClick={() => {
                        void messagesQuery.fetchNextPage();
                    }}
                >
                    <ChevronUp
                        size={16}
                        aria-hidden="true"
                    />

                    {messagesQuery.isFetchingNextPage
                        ? 'Loading...'
                        : 'Load older messages'}
                </Button>
            )}

            {/* Chat History */}
            <div
                ref={scrollContainer}
                aria-label="Lobby chat messages"
                className="
                    ink-lobby__chat-list
                    space-y-3
                "
            >
                {messagesQuery.isError ? (
                    <p
                        role="alert"
                        className="py-4 text-sm text-ink-red"
                    >
                        Unable to load lobby messages.
                        Please try Refresh.
                    </p>
                ) : messagesQuery.isPending ? (
                    <p
                        role="status"
                        className="text-sm text-ink-panel-muted"
                    >
                        Loading messages...
                    </p>
                ) : messages.length === 0 ? (
                    <p
                        className="
                            py-16 text-center
                            text-sm italic text-ink-panel-muted
                        "
                    >
                        No messages yet.
                    </p>
                ) : (

                    messages.map((message) => {
                        const isOwn =
                            message.senderUserId === user?.id;

                        const isGuestSender =
                            message.senderUsername?.startsWith(
                                'Guest-'
                            ) ?? false;

                        const senderName =
                            message.senderDisplayName?.trim() ||
                            message.senderUsername?.trim() ||
                            'Anonymous';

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
                                    className={
                                        isOwn
                                            ? 'ink-lobby__chat-message ink-lobby__chat-message--own'
                                            : 'ink-lobby__chat-message'
                                    }
                                >
                                    <div
                                        className="
                                            flex flex-wrap items-center
                                            justify-between gap-2
                                        "
                                    >
                                        {isGuestSender ? (
                                            <span
                                                className="
                                                    text-xs font-semibold
                                                    text-ink-jade
                                                "
                                                title={senderName}
                                            >
                                                {senderName}
                                            </span>
                                        ) : (
                                            <Link
                                                to={`/players/${message.senderUserId}`}
                                                className="
                                                    text-xs font-semibold
                                                    text-ink-jade
                                                    hover:underline
                                                "
                                            >
                                                {senderName}
                                            </Link>
                                        )}



                                        <time
                                            dateTime={message.createdAt}
                                            className="
                                                text-[10px]
                                                text-ink-panel-muted
                                            "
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

                                    <p
                                        className="
                                            mt-1 whitespace-pre-wrap
                                            break-words text-sm
                                            text-ink-panel-text
                                        "
                                    >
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
                    className="text-xs text-ink-red"
                >
                    {toApiError(
                        sendMessage.error
                    ).message}
                </p>
            )}

            {/* Message Composer */}
            <form
                onSubmit={handleSubmit}
                className="flex items-end gap-2"
            >
                <label
                    htmlFor="lobby-chat-input"
                    className="sr-only"
                >
                    Lobby chat message
                </label>

                <textarea
                    id="lobby-chat-input"
                    value={draft}
                    onChange={(event) => {
                        setDraft(event.target.value);
                    }}
                    maxLength={MAX_MESSAGE_LENGTH}
                    rows={2}
                    placeholder="Type a message..."
                    disabled={sendMessage.isPending}
                    className="
                        ink-lobby__chat-input
                        min-w-0 flex-1 resize-none
                        p-3 text-sm
                    "
                />

                <Button
                    type="submit"
                    size="sm"
                    isLoading={sendMessage.isPending}
                    disabled={!draft.trim()}
                    aria-label="Send lobby message"
                >
                    <Send
                        size={18}
                        aria-hidden="true"
                    />
                </Button>
            </form>
        </div>
    );
}