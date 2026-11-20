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
    return (
        <div className="space-y-4">
            <div
                className="
                    ink-ui
                    grid grid-cols-1 gap-4
                    md:grid-cols-2
                "
                data-ink-theme="light"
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
            </div>

            {currentRoomCard && (
                <div className="min-w-0">
                    {currentRoomCard}
                </div>
            )}
        </div>
    );
}
