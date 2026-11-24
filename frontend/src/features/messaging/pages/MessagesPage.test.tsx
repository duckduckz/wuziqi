import {
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import {
    fireEvent,
    render,
    screen,
} from '@testing-library/react';

import {
    MemoryRouter,
    NavLink,
    Route,
    Routes,
} from 'react-router';

import { MessagesPage } from './MessagesPage';

vi.mock(
    '../components/ConversationSidebar',
    () => ({
        ConversationSidebar: ({
            activeConversationId,
        }: {
            activeConversationId?: string;
        }) => (
            <aside
                aria-label="Conversations"
                data-active={activeConversationId}
            >
                <NavLink to="/messages/conversation-1">
                    test123
                </NavLink>

                <NavLink to="/messages/conversation-2">
                    player002
                </NavLink>
            </aside>
        ),
    })
);

vi.mock(
    '../components/PrivateChatPanel',
    () => ({
        PrivateChatPanel: ({
            conversationId,
        }: {
            conversationId: string;
        }) => (
            <section aria-label="Private chat">
                Active conversation: {conversationId}
            </section>
        ),
    })
);

function renderMessagesPage(
    path = '/messages'
) {
    return render(
        <MemoryRouter initialEntries={[path]}>
            <Routes>
                <Route
                    path="/messages"
                    element={<MessagesPage />}
                />

                <Route
                    path="/messages/:conversationId"
                    element={<MessagesPage />}
                />
            </Routes>
        </MemoryRouter>
    );
}

describe('MessagesPage', () => {
    it('renders the Chinese ink messaging page', () => {
        const { container } =
            renderMessagesPage();

        expect(
            screen.getByRole('heading', {
                level: 1,
                name: 'Messages',
            })
        ).toBeInTheDocument();

        expect(
            container.querySelector('.ink-messages')
        ).toHaveAttribute(
            'data-ink-theme',
            'light'
        );
    });

    it('shows the welcome state without a selected conversation', () => {
        renderMessagesPage();

        expect(
            screen.getByRole('heading', {
                name: 'Your Conversations',
            })
        ).toBeInTheDocument();

        expect(
            screen.queryByRole('region', {
                name: 'Private chat',
            })
        ).not.toBeInTheDocument();
    });

    it('opens a conversation from the URL', () => {
        renderMessagesPage(
            '/messages/conversation-1'
        );

        expect(
            screen.getByText(
                'Active conversation: conversation-1'
            )
        ).toBeInTheDocument();

        expect(
            screen.getByRole('complementary', {
                name: 'Conversations',
            })
        ).toHaveAttribute(
            'data-active',
            'conversation-1'
        );
    });

    it('opens a selected conversation from the sidebar', async () => {
        renderMessagesPage();

        fireEvent.click(
            screen.getByRole('link', {
                name: 'test123',
            })
        );

        expect(
            await screen.findByText(
                'Active conversation: conversation-1'
            )
        ).toBeInTheDocument();
    });

    it('switches between conversations', async () => {
        renderMessagesPage(
            '/messages/conversation-1'
        );

        fireEvent.click(
            screen.getByRole('link', {
                name: 'player002',
            })
        );

        expect(
            await screen.findByText(
                'Active conversation: conversation-2'
            )
        ).toBeInTheDocument();

        expect(
            screen.queryByText(
                'Active conversation: conversation-1'
            )
        ).not.toBeInTheDocument();
    });

    it('returns to the conversation list', async () => {
        renderMessagesPage(
            '/messages/conversation-1'
        );

        fireEvent.click(
            screen.getByRole('link', {
                name: 'All conversations',
            })
        );

        expect(
            await screen.findByRole('heading', {
                name: 'Your Conversations',
            })
        ).toBeInTheDocument();
    });
});