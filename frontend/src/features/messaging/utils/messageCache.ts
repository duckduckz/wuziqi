import type { InfiniteData } from '@tanstack/react-query';
import type { PrivateMessage } from '@/types/api';

export type PrivateMessagePages = InfiniteData<
    PrivateMessage[],
    string | null
>;

export function compareMessages(
    first: PrivateMessage,
    second: PrivateMessage
): number {
    const difference =
        Date.parse(first.createdAt) -
        Date.parse(second.createdAt);

    return (
        difference ||
        first.id.localeCompare(second.id)
    );
}

function mergeMessage(
    previous: PrivateMessage | undefined,
    incoming: PrivateMessage
): PrivateMessage {
    if (!previous) {
        return incoming;
    }

    // read message wont become unread cause older response arrives later.
    return {
        ...previous,
        ...incoming,
        readAt:
            incoming.readAt ??
            previous.readAt,
    };
}

export function uniqueMessages(
    messages: PrivateMessage[]
): PrivateMessage[] {
    const items =
        new Map<string, PrivateMessage>();

    for (const message of messages) {
        items.set(
            message.id,
            mergeMessage(
                items.get(message.id),
                message
            )
        );
    }

    return Array
        .from(items.values())
        .sort(compareMessages);
}

export function getAllMessages(
    data: PrivateMessagePages | undefined
): PrivateMessage[] {
    if (!data) {
        return [];
    }

    return uniqueMessages(
        data.pages.flat()
    );
}

export function insertPrivateMessage(
    current: PrivateMessagePages | undefined,
    message: PrivateMessage
): PrivateMessagePages {
    if (!current || current.pages.length === 0) {
        return {
            pages: [[message]],
            pageParams: [null],
        };
    }

    const [firstPage, ...olderPages] =
        current.pages;

    const existing = current.pages
        .flat()
        .find(item => item.id === message.id);

    const merged = mergeMessage(
        existing,
        message
    );

    const latest = uniqueMessages([
        ...firstPage,
        merged,
    ]).reverse();

    return {
        ...current,
        pages: [
            latest,
            ...olderPages.map(page =>
                page.filter(item =>
                    item.id !== message.id)
            ),
        ],
    };
}
