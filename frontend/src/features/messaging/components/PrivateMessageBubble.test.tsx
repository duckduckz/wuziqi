import {
    describe,
    expect,
    it,
} from 'vitest';

import {
    render,
    screen,
} from '@testing-library/react';

import type {
    PrivateMessage,
} from '@/types/api';

import {
    PrivateMessageBubble,
} from './PrivateMessageBubble';

const message: PrivateMessage = {
    id: 'message-1',
    conversationId: 'conversation-1',
    senderUserId: 'player-1',
    senderUsername: 'test123',
    senderDisplayName: 'Test Player',
    content: 'Would you like to play Gomoku?',
    createdAt: '2026-11-24T10:00:00Z',
    readAt: null,
};

describe('PrivateMessageBubble', () => {
    it('renders an incoming message', () => {
        render(
            <PrivateMessageBubble
                message={message}
                currentUserId="player-2"
            />
        );

        expect(
            screen.getByText('Test Player')
        ).toBeInTheDocument();

        expect(
            screen.getByText(message.content)
        ).toBeInTheDocument();

        expect(
            screen.queryByLabelText('Message sent')
        ).not.toBeInTheDocument();
    });

    it('renders an outgoing message as You', () => {
        render(
            <PrivateMessageBubble
                message={message}
                currentUserId="player-1"
            />
        );

        expect(
            screen.getByText('You')
        ).toBeInTheDocument();

        expect(
            screen.getByLabelText('Message sent')
        ).toBeInTheDocument();
    });

    it('shows a read receipt for read messages', () => {
        render(
            <PrivateMessageBubble
                message={{
                    ...message,
                    readAt: '2026-11-24T11:00:00Z',
                }}
                currentUserId="player-1"
            />
        );

        expect(
            screen.getByLabelText('Message read')
        ).toBeInTheDocument();
    });

    it('uses the username when display name is empty', () => {
        render(
            <PrivateMessageBubble
                message={{
                    ...message,
                    senderDisplayName: '',
                }}
                currentUserId="player-2"
            />
        );

        expect(
            screen.getByText('test123')
        ).toBeInTheDocument();
    });

    it('renders message content as plain text', () => {
        const content =
            '<script>alert("test")</script>';

        const { container } = render(
            <PrivateMessageBubble
                message={{
                    ...message,
                    content,
                }}
                currentUserId="player-2"
            />
        );

        expect(
            screen.getByText(content)
        ).toBeInTheDocument();

        expect(
            container.querySelector('script')
        ).toBeNull();
    });
});