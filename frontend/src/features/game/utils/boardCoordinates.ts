export const BOARD_SIZE = 15;
export const BOARD_LETTERS = 'ABCDEFGHIJKLMNO';
export const BOARD_START_X = 48;
export const BOARD_START_Y = 36;
export const BOARD_SPACING = 34;
export const BOARD_END_X = BOARD_START_X + (BOARD_SIZE - 1) * BOARD_SPACING;
export const BOARD_END_Y = BOARD_START_Y + (BOARD_SIZE - 1) * BOARD_SPACING;
export const BOARD_VIEWBOX_WIDTH = 572;
export const BOARD_VIEWBOX_HEIGHT = 560;

export interface BoardPosition {
    row: number;
    column: number;
}

export interface SvgPosition {
    x: number;
    y: number;
}

export function isValidBoardPosition(
    row: number,
    column: number
): boolean {
    return (
        Number.isInteger(row) &&
        Number.isInteger(column) &&
        row >= 0 &&
        row < BOARD_SIZE &&
        column >= 0 &&
        column < BOARD_SIZE
    );
}

export function toSvgPosition(
    row: number,
    column: number
): SvgPosition {
    return {
        x: BOARD_START_X + column * BOARD_SPACING,
        y: BOARD_START_Y + row * BOARD_SPACING,
    };
}

export function toBoardLabel(row: number, column: number): string {
    if (!isValidBoardPosition(row, column)) {
        throw new RangeError('Invalid Gomoku board position.');
    }

    const letter = BOARD_LETTERS[column];
    const number = BOARD_SIZE - row;

    return `${letter}${number}`;
}

export function fromBoardLabel(value: string): BoardPosition | null {
    const match = /^([A-O])(1[0-5]|[1-9])$/i.exec(
        value.trim()
    );

    if (!match) {
        return null;
    }

    const column = BOARD_LETTERS.indexOf(
        match[1].toUpperCase()
    );

    const row = BOARD_SIZE - Number(match[2]);

    if (!isValidBoardPosition(row, column)) {
        return null;
    }

    return {
        row,
        column,
    };
}

export function boardPositionKey(row: number, column: number): string {
    return `${row}:${column}`;
}