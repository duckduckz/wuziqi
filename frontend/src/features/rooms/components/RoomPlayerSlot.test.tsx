import { describe, expect, it } from 'vitest';

import { render, screen } from '@testing-library/react';

import { MemoryRouter } from 'react-router';

import type { RoomMember } from '@/types/api';

import { RoomPlayerSlot } from './RoomPlayerSlot';

const host: RoomMember = {
    userId: 'host-001',
    userName: 'testhost',
    displayName: 'Test Host',
    isHost: true,
    joinedAt: '2026-11-21T09:00:00Z',
};

describe('RoomPlayerSlot ink design', () => {
    it('renders the host with the black stone', () => {
        const { container } = render(
            <MemoryRouter>
                <RoomPlayerSlot
                    player={host}
                    color="black"
                />
            </MemoryRouter>
        );

        expect(
            screen.getByRole('link', {
                name: 'Test Host',
            })
        ).toHaveAttribute(
            'href',
            '/players/host-001'
        );

        expect(
            screen.getByText('Host')
        ).toBeInTheDocument();

        expect(
            screen.getByText('Black')
        ).toBeInTheDocument();

        expect(
            container.querySelector(
                '.ink-room__slot-art'
            )
        ).toHaveAttribute(
            'aria-hidden',
            'true'
        );
    });

    it('renders an empty white player slot', () => {
        const { container } = render(
            <MemoryRouter>
                <RoomPlayerSlot
                    color="white"
                />
            </MemoryRouter>
        );

        expect(
            screen.getByText(
                'Waiting for opponent...'
            )
        ).toBeInTheDocument();

        expect(
            screen.getByText('White')
        ).toBeInTheDocument();

        expect(
            container.querySelector(
                '[data-occupied="false"]'
            )
        ).toBeInTheDocument();
    });
});