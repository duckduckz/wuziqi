import { GameResult,type GameDetails,type GameMove } from '@/types/api';
import type { BoardStone,BoardWinningLine } from '../types/board';
import { BOARD_SIZE,boardPositionKey,isValidBoardPosition } from './boardCoordinates';

export interface MappedGameBoard {
    stones: BoardStone[];
    moves: GameMove[];
    lastMoveId: string | null;
    winningLine: BoardWinningLine | null;
    isConsistent: boolean;
}

export function normalizeMoves(moves: GameMove[]): GameMove[] {
    const byId = new Map<string, GameMove>();

    for (const move of moves) {
        byId.set(move.id, move);
    }

    return [...byId.values()].sort(
        (first, second) =>
            first.moveNumber - second.moveNumber
    );
}

export function findWinningLine(stones: BoardStone[],lastMove: BoardStone | null): BoardWinningLine | null {
    if (!lastMove) {
        return null;
    }

    const positions = new Set(
        stones
            .filter((stone) => stone.color === lastMove.color)
            .map((stone) =>
                boardPositionKey(stone.row, stone.column)
            )
    );

    const directions = [
        { row: 0, column: 1 },
        { row: 1, column: 0 },
        { row: 1, column: 1 },
        { row: 1, column: -1 },
    ];

    for (const direction of directions) {
        let startRow = lastMove.row;
        let startColumn = lastMove.column;
        let endRow = lastMove.row;
        let endColumn = lastMove.column;

        while (
            isValidBoardPosition(
                startRow - direction.row,
                startColumn - direction.column
            ) &&
            positions.has(
                boardPositionKey(
                    startRow - direction.row,
                    startColumn - direction.column
                )
            )
        ) {
            startRow -= direction.row;
            startColumn -= direction.column;
        }

        while (
            isValidBoardPosition(
                endRow + direction.row,
                endColumn + direction.column
            ) &&
            positions.has(
                boardPositionKey(
                    endRow + direction.row,
                    endColumn + direction.column
                )
            )
        ) {
            endRow += direction.row;
            endColumn += direction.column;
        }

        const length = Math.max(
            Math.abs(endRow - startRow),
            Math.abs(endColumn - startColumn)
        ) + 1;

        if (length >= 5) {
            return {
                start: {
                    row: startRow,
                    column: startColumn,
                },
                end: {
                    row: endRow,
                    column: endColumn,
                },
            };
        }
    }

    return null;
}

export function mapGameBoard(game: GameDetails): MappedGameBoard {
    const moves = normalizeMoves(game.moves);

    const occupied = new Set<string>();
    const moveNumbers = new Set<number>();

    let isConsistent =
        moves.length === game.lastMoveNumber &&
        moves.length <= BOARD_SIZE * BOARD_SIZE &&
        moves.length === game.moves.length;

    const stones: BoardStone[] = [];

    for (const move of moves) {
        const positionKey = boardPositionKey(
            move.row,
            move.column
        );

        if (
            !isValidBoardPosition(move.row, move.column) ||
            occupied.has(positionKey) ||
            moveNumbers.has(move.moveNumber) ||
            move.moveNumber !== stones.length + 1
        ) {
            isConsistent = false;
            continue;
        }

        if (
            move.playerUserId !== game.blackPlayerId &&
            move.playerUserId !== game.whitePlayerId
        ) {
            isConsistent = false;
            continue;
        }

        occupied.add(positionKey);
        moveNumbers.add(move.moveNumber);

        stones.push({
            id: move.id,
            row: move.row,
            column: move.column,
            moveNumber: move.moveNumber,
            color:
                move.playerUserId === game.blackPlayerId
                    ? 'black'
                    : 'white',
        });
    }

    const lastMove = stones[stones.length - 1] ?? null;

    let winningLine: BoardWinningLine | null = null;

    const isFiveInRowResult = game.result === GameResult.BlackWin || game.result === GameResult.WhiteWin;

    if (
        isConsistent &&
        isFiveInRowResult &&
        lastMove &&
        (
            (lastMove.color === 'black' &&
                game.winnerUserId === game.blackPlayerId) ||
            (lastMove.color === 'white' &&
                game.winnerUserId === game.whitePlayerId)
        )
    ) {
        winningLine = findWinningLine(stones, lastMove);
    }

    return {
        stones,
        moves,
        lastMoveId: lastMove?.id ?? null,
        winningLine,
        isConsistent,
    };
}