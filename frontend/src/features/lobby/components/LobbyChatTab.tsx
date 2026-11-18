import {
    useEffect,
    useRef,
    useState,
    type SubmitEvent,
} from 'react';

import {
    Send,
    ChevronUp,
} from 'lucide-react';

import {
    useInfiniteQuery,
    useMutation,
    useQueryClient,
} from '@tanstack/react-query';

import { Link } from 'react-router';

import {
    Button,
    ErrorState,
} from '@/components/ui';

import type { LobbyMessage } from '@/types/api';

import { useAuth } from '@/features/auth/hooks/useAuth';

import { queryKeys } from '@/lib/api/queryKeys';
import { toApiError } from '@/lib/api/apiError';

import { lobbyApi } from '../api/lobbyApi';

const PAGE_SIZE = 20;
const MAX_MESSAGE_LENGTH = 1000;

export function LobbyChatTab() {
    const queryClient = useQueryClient();
    const { user } = useAuth();

    const [draft, setDraft] = useState('');

    const scrollContainer = useRef<HTMLDivElement>(null);
    const lastNewestMessageId = useRef<string | null>(null);

    const messagesQuery = useInfiniteQuery({
        queryKey: queryKeys.messages.lobby({
            take: PAGE_SIZE,
        }),

        initialPageParam: undefined as string | undefined,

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

            // Server returns newest messages first.
            return lastPage[lastPage.length - 1]?.createdAt;
        },

        staleTime: 10_000,
    });

    const sendMessage = useMutation({
        mutationFn: (content: string) =>
            lobbyApi.sendLobbyMessage({
                content,
            }),

        onSuccess: async () => {
            setDraft('');

            await queryClient.invalidateQueries({
                queryKey: ['messages', 'lobby'],
            });
        },
    });

    // Merge history pages by message ID to prevent duplicate
    // rendering when pages overlap after a refetch.
    const uniqueMessages = new Map<string, LobbyMessage>();

    for (const page of messagesQuery.data?.pages ?? []) {
        for (const message of page) {
            uniqueMessages.set(message.id, message);
        }
    }

    const messages = [...uniqueMessages.values()].sort(
        (first, second) => {
            const dateDifference =
                Date.parse(first.createdAt) -
                Date.parse(second.createdAt);

            return (
                dateDifference ||
                first.id.localeCompare(second.id)
            );
        }
    );

    // Scroll to the latest message when it first loads,
    // or when a new message arrives and the user is
    // already close to the bottom.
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

        if (isInitialLoad || distanceFromBottom < 120) {
            container.scrollTop = container.scrollHeight;
        }

        lastNewestMessageId.current = newestMessageId;
    }, [newestMessageId]);

    function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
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
            <div
                className="
                    flex items-center justify-between
                    gap-2 text-xs text-slate-400
                "
            >
                <span>Global Lobby Chat</span>
                <span>Max 1000 characters</span>
            </div>

            {messagesQuery.isError && (
                <ErrorState
                    message={toApiError(messagesQuery.error).message}
                    onRetry={() => {
                        void messagesQuery.refetch();
                    }}
                />
            )}

            {messagesQuery.hasNextPage && (
                <Button
                    variant="outline"
                    size="sm"
                    disabled={messagesQuery.isFetchingNextPage}
                    onClick={() => {
                        void messagesQuery.fetchNextPage();
                    }}
                >
                    <ChevronUp size={16} />

                    {messagesQuery.isFetchingNextPage
                        ? 'Loading...'
                        : 'Load older messages'}
                </Button>
            )}

            <div
                ref={scrollContainer}
                aria-label="Lobby chat messages"
                className="
                    h-[360px] space-y-3 overflow-y-auto
                    rounded-xl border border-white/10
                    bg-[#07162e]/65 p-3
                "
            >
                {messagesQuery.isPending ? (
                    <p
                        role="status"
                        className="text-sm text-slate-400"
                    >
                        Loading messages...
                    </p>
                ) : messages.length === 0 ? (
                    <p className="py-10 text-center text-sm text-slate-400">
                        No messages yet. Start the conversation!
                    </p>
                ) : (
                    messages.map((message) => {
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
                                        max-w-[90%] rounded-xl
                                        border px-3 py-2
                                        ${
                                            isOwn
                                                ? 'border-cyan-400/40 bg-cyan-500/15'
                                                : 'border-white/10 bg-slate-800/75'
                                        }
                                    `}
                                >
                                    <div
                                        className="
                                            flex flex-wrap items-center
                                            justify-between gap-2
                                        "
                                    >
                                        <Link
                                            to={`/players/${message.senderUserId}`}
                                            className="
                                                text-xs font-bold
                                                text-cyan-200
                                                hover:underline
                                            "
                                        >
                                            {message.senderDisplayName ||
                                                message.senderUsername}
                                        </Link>

                                        <time
                                            dateTime={message.createdAt}
                                            className="text-[10px] text-slate-400"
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
                                            text-slate-100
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
                    className="text-xs text-rose-300"
                >
                    {toApiError(sendMessage.error).message}
                </p>
            )}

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
                    onChange={(event) =>
                        setDraft(event.target.value)
                    }
                    maxLength={MAX_MESSAGE_LENGTH}
                    rows={2}
                    placeholder="Write a message..."
                    disabled={sendMessage.isPending}
                    className="
                        min-h-12 flex-1 resize-none
                        rounded-xl border border-cyan-400/25
                        bg-slate-950/75 p-3
                        text-sm text-white
                        outline-none focus:border-cyan-300
                    "
                />

                <Button
                    type="submit"
                    size="sm"
                    isLoading={sendMessage.isPending}
                    disabled={!draft.trim()}
                    aria-label="Send lobby message"
                >
                    <Send size={18} />
                </Button>
            </form>
        </div>
    );
}