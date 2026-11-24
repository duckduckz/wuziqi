import { Check, CheckCheck } from 'lucide-react';

import type { Guid, PrivateMessage } from '@/types/api';

interface PrivateMessageBubbleProps {
    message: PrivateMessage;
    currentUserId?: Guid;
}

function formatMessageTime(
    value: string
): string {
    return new Date(value).toLocaleTimeString(
        [],
        {
            hour: '2-digit',
            minute: '2-digit',
        }
    );
}

export function PrivateMessageBubble({
    message,
    currentUserId,
}: PrivateMessageBubbleProps) {
    const isOwn =
        message.senderUserId === currentUserId;

    const senderName = isOwn
        ? 'You'
        : (
            message.senderDisplayName?.trim() ||
            message.senderUsername?.trim() ||
            'Unknown player'
        );

    const isRead =
        message.readAt !== null;

    return (
        <div
            className="ink-messages__message-row"
            data-own={isOwn}
        >
            <article
                className="ink-messages__bubble"
                data-own={isOwn}
            >
                <div className="ink-messages__bubble-meta">
                    <span className="ink-messages__sender">
                        {senderName}
                    </span>

                    <time
                        dateTime={message.createdAt}
                        title={
                            new Date(
                                message.createdAt
                            ).toLocaleString()
                        }
                    >
                        {formatMessageTime(
                            message.createdAt
                        )}
                    </time>
                </div>

                <p className="ink-messages__bubble-content">
                    {message.content}
                </p>

                {isOwn && (
                    <div
                        className="ink-messages__receipt"
                        data-read={isRead}
                        aria-label={
                            isRead
                                ? 'Message read'
                                : 'Message sent'
                        }
                        title={
                            isRead && message.readAt
                                ? `Read at ${
                                    new Date(
                                        message.readAt
                                    ).toLocaleString()
                                }`
                                : 'Message sent'
                        }
                    >
                        {isRead ? (
                            <CheckCheck
                                size={14}
                                aria-hidden="true"
                            />
                        ) : (
                            <Check
                                size={14}
                                aria-hidden="true"
                            />
                        )}

                        <span>
                            {isRead ? 'Read' : 'Sent'}
                        </span>
                    </div>
                )}
            </article>
        </div>
    );
}
