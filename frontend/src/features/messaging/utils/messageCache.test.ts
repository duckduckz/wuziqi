import {
    describe,
    expect,
    it,
} from 'vitest';

import type {
    PrivateMessage,
} from '@/types/api';

import {
    getAllMessages,
    insertPrivateMessage,
    uniqueMessages,
    type PrivateMessagePages,
} from './messageCache';

function createMessage(
    overrides: Partial<PrivateMessage> = {}
): PrivateMessage {
    return {
        id: 'message-1',
        conversationId: 'conversation-1',
        senderUserId: 'player-1',
        senderUsername: 'test123',
        senderDisplayName: 'test123',
        content: 'Hello!',
        createdAt: '2026-11-24T10:00:00Z',
        readAt: null,
        ...overrides,
    };
}

describe('private message cache', () => {
    it('removes duplicate messages by ID', () => {
        const message = createMessage();

        const result = uniqueMessages([
            message,
            message,
        ]);

        expect(result).toHaveLength(1);
        expect(result[0]).toEqual(message);
    });

    it('keeps messages with different IDs', () => {
        const first = createMessage({
            id: 'message-1',
        });

        const second = createMessage({
            id: 'message-2',
        });

        const result = uniqueMessages([
            first,
            second,
        ]);

        expect(result).toHaveLength(2);
    });

    it('sorts messages from oldest to newest', () => {
        const older = createMessage({
            id: 'older',
            createdAt: '2026-11-24T10:00:00Z',
        });

        const newer = createMessage({
            id: 'newer',
            createdAt: '2026-11-24T11:00:00Z',
        });

        const result = uniqueMessages([
            newer,
            older,
        ]);

        expect(result.map(message => message.id))
            .toEqual([
                'older',
                'newer',
            ]);
    });

    it('preserves an existing read timestamp', () => {
        const readMessage = createMessage({
            readAt: '2026-11-24T11:00:00Z',
        });

        const staleMessage = createMessage({
            readAt: null,
        });

        const result = uniqueMessages([
            readMessage,
            staleMessage,
        ]);

        expect(result).toHaveLength(1);

        expect(result[0]?.readAt).toBe(
            '2026-11-24T11:00:00Z'
        );
    });

    it('creates a cache from the successful POST response', () => {
        const message = createMessage();

        const result = insertPrivateMessage(
            undefined,
            message
        );

        expect(result.pages).toEqual([
            [message],
        ]);

        expect(result.pageParams).toEqual([
            null,
        ]);
    });

    it('does not insert the same POST response twice', () => {
        const message = createMessage();

        const initial = insertPrivateMessage(
            undefined,
            message
        );

        const result = insertPrivateMessage(
            initial,
            message
        );

        expect(
            getAllMessages(result)
        ).toHaveLength(1);
    });

    it('inserts new messages without losing older pages', () => {
        const older = createMessage({
            id: 'older',
            createdAt: '2026-11-24T09:00:00Z',
        });

        const current = createMessage({
            id: 'current',
            createdAt: '2026-11-24T10:00:00Z',
        });

        const newest = createMessage({
            id: 'newest',
            createdAt: '2026-11-24T11:00:00Z',
        });

        const initial: PrivateMessagePages = {
            pages: [
                [current],
                [older],
            ],
            pageParams: [
                null,
                current.createdAt,
            ],
        };

        const result = insertPrivateMessage(
            initial,
            newest
        );

        expect(result.pages).toHaveLength(2);

        expect(
            getAllMessages(result).map(
                message => message.id
            )
        ).toEqual([
            'older',
            'current',
            'newest',
        ]);
    });

    it('returns an empty array without cached history', () => {
        expect(
            getAllMessages(undefined)
        ).toEqual([]);
    });
});
