import {
    useEffect,
    useRef,
    useState,
    type SubmitEvent,
} from 'react';

import { Send } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { Button, ErrorState, Modal } from '@/components/ui';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { messagesApi } from '@/lib/api/messagesApi';
import { queryKeys } from '@/lib/api/queryKeys';
import { toApiError } from '@/lib/api/apiError';

interface PlayerMessageDialogProps {
    conversationId: string;
    playerName: string;
    onClose: () => void;
}

const PAGE_SIZE = 30;
const MAX_MESSAGE_LENGTH = 1000;

export function PlayerMessageDialog({
    conversationId,
    playerName,
    onClose,
}: PlayerMessageDialogProps) {
    const queryClient = useQueryClient();

    const {
        user,
        isRegistered,
    } = useAuth();

    const [draft, setDraft] = useState('');

    const scrollRef =
        useRef<HTMLDivElement>(null);

    const messagesQuery = useQuery({
        queryKey: queryKeys.messages.conversation(
            conversationId,
            { take: PAGE_SIZE }
        ),

        queryFn: ({ signal }) =>
            messagesApi.getPrivateMessages(
                conversationId,
                { take: PAGE_SIZE },
                signal
            ),

        enabled: isRegistered,

        staleTime: 3_000,
        refetchInterval: 4_000,
        refetchOnWindowFocus: true,
    });

    const messages = [
        ...(messagesQuery.data ?? []),
    ].sort((first, second) => {
        const difference =
            Date.parse(first.createdAt) -
            Date.parse(second.createdAt);

        return (
            difference ||
            first.id.localeCompare(second.id)
        );
    });

    const newestMessageId =
        messages[messages.length - 1]?.id;

    useEffect(() => {
        const container = scrollRef.current;

        if (!container) {
            return;
        }

        container.scrollTop =
            container.scrollHeight;
    }, [newestMessageId]);


    // Send private message

    const sendMessage = useMutation({
        mutationFn: (content: string) =>
            messagesApi.sendPrivateMessage(
                conversationId,
                { content }
            ),

        onSuccess: async () => {
            setDraft('');

            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: [
                        'messages',
                        'conversation',
                        conversationId,
                    ],
                }),

                queryClient.invalidateQueries({
                    queryKey: [
                        'messages',
                        'conversations',
                    ],
                }),
            ]);
        },
    });


    // Mark incoming messages as read

    const markRead = useMutation({
        mutationFn: () =>
            messagesApi.markConversationRead(
                conversationId
            ),

        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: [
                        'messages',
                        'conversation',
                        conversationId,
                    ],
                }),

                queryClient.invalidateQueries({
                    queryKey:
                        queryKeys.messages.unreadCount,
                }),

                queryClient.invalidateQueries({
                    queryKey: [
                        'messages',
                        'conversations',
                    ],
                }),
            ]);
        },
    });

    const hasUnreadMessages = messages.some(
        (message) =>
            message.senderUserId !== user?.id &&
            message.readAt === null
    );

    function handleSubmit(
        event: SubmitEvent<HTMLFormElement>
    ): void {
        event.preventDefault();

        const content = draft.trim();

        if (
            !isRegistered ||
            !content ||
            content.length > MAX_MESSAGE_LENGTH ||
            sendMessage.isPending
        ) {
            return;
        }

        sendMessage.mutate(content);
    }

    function handleClose(): void {
        if (!sendMessage.isPending) {
            onClose();
        }
    }

    if (!isRegistered) {
        return null;
    }

    return (
        <Modal
            open
            title={`Message · ${playerName}`}
            description="Private conversation"
            onClose={handleClose}
            closeOnBackdrop={
                !sendMessage.isPending
            }
        >
            <div className="space-y-4">
                <div
                    ref={scrollRef}
                    aria-label="Private messages"
                    className="
                        ink-lobby__private-chat
                        space-y-3
                    "
                >
                    {messagesQuery.isPending ? (
                        <p
                            role="status"
                            className="
                                py-8 text-center text-sm
                                text-ink-panel-muted
                            "
                        >
                            Loading messages...
                        </p>
                    ) : messagesQuery.isError ? (
                        <ErrorState
                            message={toApiError(
                                messagesQuery.error
                            ).message}
                            onRetry={() => {
                                void messagesQuery.refetch();
                            }}
                        />
                    ) : messages.length === 0 ? (
                        <p
                            className="
                                py-12 text-center
                                text-sm italic
                                text-ink-panel-muted
                            "
                        >
                            No messages yet.
                            Say hello!
                        </p>
                    ) : (
                        messages.map((message) => {
                            const isOwn =
                                message.senderUserId ===
                                user?.id;

                            const senderName = isOwn
                                ? 'You'
                                : (
                                    message.senderDisplayName?.trim() ||
                                    message.senderUsername ||
                                    playerName
                                );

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
                                                flex items-center
                                                justify-between gap-3
                                            "
                                        >
                                            <span
                                                className="
                                                    text-xs font-semibold
                                                    text-ink-jade
                                                "
                                            >
                                                {senderName}
                                            </span>

                                            <time
                                                dateTime={
                                                    message.createdAt
                                                }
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

                {hasUnreadMessages && (
                    <button
                        type="button"
                        disabled={markRead.isPending}
                        className="
                            ink-lobby__player-action
                            ink-lobby__player-action--message
                        "
                        onClick={() => {
                            markRead.mutate();
                        }}
                    >
                        {markRead.isPending
                            ? 'Marking as read...'
                            : 'Mark messages as read'}
                    </button>
                )}

                {markRead.isError && (
                    <p
                        role="alert"
                        className="text-xs text-ink-red"
                    >
                        {toApiError(
                            markRead.error
                        ).message}
                    </p>
                )}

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

                {/* Private message composer */}

                <form
                    onSubmit={handleSubmit}
                    className="flex items-end gap-2"
                >
                    <label
                        htmlFor="private-chat-input"
                        className="sr-only"
                    >
                        Private message
                    </label>

                    <textarea
                        id="private-chat-input"
                        value={draft}
                        onChange={(event) => {
                            setDraft(
                                event.target.value
                            );
                        }}
                        maxLength={MAX_MESSAGE_LENGTH}
                        rows={2}
                        disabled={
                            sendMessage.isPending
                        }
                        placeholder="Type a private message..."
                        className="
                            ink-lobby__chat-input
                            min-w-0 flex-1 resize-none
                            p-3 text-sm
                        "
                    />

                    <Button
                        type="submit"
                        size="sm"
                        aria-label="Send private message"
                        isLoading={
                            sendMessage.isPending
                        }
                        disabled={!draft.trim()}
                    >
                        <Send
                            size={18}
                            aria-hidden="true"
                        />
                    </Button>
                </form>
            </div>
        </Modal>
    );
}
