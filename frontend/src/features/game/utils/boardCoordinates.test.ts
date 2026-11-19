import {
    describe,
    expect,
    it,
} from 'vitest';

import {
    fromBoardLabel,
    isValidBoardPosition,
    toBoardLabel,
    toSvgPosition,
} from './boardCoordinates';

describe('boardCoordinates', () => {
    it('converts the top-left position to A15', () => {
        expect(toBoardLabel(0, 0)).toBe('A15');
    });

    it('converts the center position to H8', () => {
        expect(toBoardLabel(7, 7)).toBe('H8');
    });

    it('converts the bottom-right position to O1', () => {
        expect(toBoardLabel(14, 14)).toBe('O1');
    });

    it('converts a label back to backend coordinates', () => {
        expect(fromBoardLabel('H8')).toEqual({
            row: 7,
            column: 7,
        });
    });

    it('accepts valid zero-based positions', () => {
        expect(isValidBoardPosition(0, 0)).toBe(true);
        expect(isValidBoardPosition(14, 14)).toBe(true);
    });

    it('rejects coordinates outside the board', () => {
        expect(isValidBoardPosition(-1, 0)).toBe(false);
        expect(isValidBoardPosition(15, 7)).toBe(false);
        expect(isValidBoardPosition(7, 15)).toBe(false);
    });

    it('returns null for invalid labels', () => {
        expect(fromBoardLabel('P8')).toBeNull();
        expect(fromBoardLabel('H16')).toBeNull();
        expect(fromBoardLabel('Z99')).toBeNull();
    });

    it('maps grid intersections to exact SVG positions', () => {
        expect(toSvgPosition(0, 0)).toEqual({
            x: 48,
            y: 36,
        });

        expect(toSvgPosition(7, 7)).toEqual({
            x: 286,
            y: 274,
        });

        expect(toSvgPosition(14, 14)).toEqual({
            x: 524,
            y: 512,
        });
    });
});