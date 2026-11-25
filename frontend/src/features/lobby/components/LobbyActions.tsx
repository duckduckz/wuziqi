import type { ReactNode } from 'react';

import { InkActionBanner } from '@/components/ui';

interface LobbyActionsProps {
    hasActiveRoom: boolean;
    onCreateRoom: () => void;
    currentRoomCard?: ReactNode;
    loginRequired?: boolean;
}

export function LobbyActions({
    hasActiveRoom,
    onCreateRoom,
    currentRoomCard,
    loginRequired = false,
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
                title={
                    loginRequired
                        ? 'Log In to Create'
                        : 'Create Room'
                }
                to={
                    loginRequired
                        ? '/login'
                        : undefined
                }
                disabled={!loginRequired && hasActiveRoom}
                onClick={
                    loginRequired
                        ? undefined
                        : onCreateRoom
                }
            />


            <InkActionBanner
                kind="play-ai"
                title="Play"
                to="/play"
            />

            {hasCurrentRoom && currentRoomCard}
        </section>
    );
}