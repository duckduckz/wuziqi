import type { ReactNode } from 'react';

import { InkActionBanner } from '@/components/ui';

interface LobbyActionsProps {
    hasActiveRoom: boolean;
    onCreateRoom: () => void;
    currentRoomCard?: ReactNode;
}

export function LobbyActions({
    hasActiveRoom,
    onCreateRoom,
    currentRoomCard,
}: LobbyActionsProps) {
    const hasCurrentRoom = Boolean(currentRoomCard);

    return (
        <section
            aria-label="Lobby actions"
            className="ink-lobby__action-row"
            data-has-current-room={hasCurrentRoom}
        >
            <InkActionBanner
                kind="create-room"
                title="Create Room"
                disabled={hasActiveRoom}
                onClick={onCreateRoom}
            />

            <InkActionBanner
                kind="play-ai"
                title="Play vs AI"
                to="/play"
            />

            {hasCurrentRoom && currentRoomCard}
        </section>
    );
}