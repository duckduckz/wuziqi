import { GomokuBoard } from '@/features/game/components/board/GomokuBoard';

import type { BoardStone } from '@/features/game/types/board';

const EMPTY_STONES: BoardStone[] = [];

export function RoomWaitingBoard() {
    return (
        <div className="ink-room__board-preview">
            <GomokuBoard
                mode="preview"
                stones={EMPTY_STONES}
                lastMoveId={null}
                winningLine={null}
                interactive={false}
                className="ink-room__board-surface"
            />
        </div>
    );
}