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
                    grid grid-cols-1 gap-4
                    md:grid-cols-2
                "
            >
                <InkActionBanner
                    kind="create-room"
                    title="Create Room"
                    description="Start a multiplayer match"
                    disabled={hasActiveRoom}
                    onClick={onCreateRoom}
                />

                <InkActionBanner
                    kind="play-ai"
                    title="Play vs AI"
                    description="Practice against the computer"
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
