import { useMemo } from 'react';
import type { GameDetails } from '@/types/api';
import { mapGameBoard, type MappedGameBoard } from '../utils/boardMapper';

const EMPTY_BOARD: MappedGameBoard = {
    stones: [],
    moves: [],
    lastMoveId: null,
    winningLine: null,
    isConsistent: true,
};

export function useGameBoardState(game: GameDetails | undefined): MappedGameBoard {
    return useMemo(
        () => game ? mapGameBoard(game) : EMPTY_BOARD,
        [game]
    );
}