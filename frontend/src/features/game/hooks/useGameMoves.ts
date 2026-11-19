import { useMemo } from 'react';
import type { GameDetails,GameMove } from '@/types/api';
import { normalizeMoves } from '../utils/boardMapper';

export function useGameMoves(game: GameDetails | undefined): GameMove[] {
    return useMemo(
        () => normalizeMoves(game?.moves ?? []),
        [game?.moves]
    );
}