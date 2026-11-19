import { AiMatchResult, type AiMatch, type AiMove } from '@/types/api';

import type { BoardStone, BoardWinningLine } from '@/features/game/types/board';

import { findWinningLine } from '@/features/game/utils/boardMapper';

import { isValidBoardPosition } from '@/features/game/utils/boardCoordinates';

export interface AiBoardState {
    stones: BoardStone[];
    lastMoveId: string | null;
    winningLine: BoardWinningLine | null;
    isConsistent: boolean;
}

export function mapAiBoard(
    match: AiMatch
): AiBoardState {
    const moves = [...match.moves].sort(
        (a, b) => a.moveNumber - b.moveNumber
    );

    const occupied = new Set<string>();
    const stones: BoardStone[] = [];

    let isConsistent =
        moves.length === match.lastMoveNumber &&
        moves.length <= 225;

    for (const move of moves) {
        const expectedMoveNumber = stones.length + 1;
        const expectedIsBot = expectedMoveNumber % 2 === 0;

        const key = `${move.row}:${move.column}`;

        if (
            !isValidBoardPosition(move.row, move.column) ||
            occupied.has(key) ||
            move.moveNumber !== expectedMoveNumber ||
            move.isBot !== expectedIsBot
        ) {
            isConsistent = false;
            break;
        }

        occupied.add(key);

        stones.push({
            id: move.id,
            moveNumber: move.moveNumber,
            row: move.row,
            column: move.column,
            color: move.isBot ? 'white' : 'black',
        });
    }

    const lastStone = stones.at(-1) ?? null;

    let winningLine: BoardWinningLine | null = null;

    const wonByFive =
        match.result === AiMatchResult.PlayerWon ||
        match.result === AiMatchResult.BotWon;

    if (
        isConsistent &&
        wonByFive &&
        lastStone
    ) {
        winningLine = findWinningLine(
            stones,
            lastStone
        );
    }

    return {
        stones,
        lastMoveId: lastStone?.id ?? null,
        winningLine,
        isConsistent,
    };
}

export function getAiMoveLabel(move: AiMove): string {
    return move.isBot ? 'AI' : 'You';
}