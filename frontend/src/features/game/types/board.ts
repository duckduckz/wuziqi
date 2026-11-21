import type { BoardPosition } from '../utils/boardCoordinates';

export type StoneColor =
 | 'black'
    | 'white';

export type GomokuBoardMode =
    | 'preview'
    | 'interactive'
    | 'spectator'
    | 'finished';

export interface BoardStone extends BoardPosition {
    id: string;
    moveNumber: number;
    color: StoneColor;
}

export interface BoardWinningLine {
    start: BoardPosition;
    end: BoardPosition;
}

export interface GomokuBoardProps {
    stones: BoardStone[];
    mode?: GomokuBoardMode;
    lastMoveId?: string | null;
    winningLine?: BoardWinningLine | null;
    interactive?: boolean;
    isSubmitting?: boolean;
    onPlaceStone?: ( position: BoardPosition) => void;
    className?: string;
    previewColor?: StoneColor;
}
