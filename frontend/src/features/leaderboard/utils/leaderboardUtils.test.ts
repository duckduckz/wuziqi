import {
    describe,
    expect,
    it,
} from 'vitest';

import {
    formatWinRate,
    formatRatingChange,
    getPaginationPages,
    getMonthStartUtc,
} from './leaderboardUtils';

describe('formatWinRate', () => {
    it('handles players without completed games', () => {
        expect(
            formatWinRate(0, 0)
        ).toBe('0.0%');
    });

    it('calculates the win rate', () => {
        expect(
            formatWinRate(8, 15)
        ).toBe('53.3%');
    });

    it('handles a perfect win rate', () => {
        expect(
            formatWinRate(10, 10)
        ).toBe('100.0%');
    });
});

describe('formatRatingChange', () => {
    it('formats positive rating changes', () => {
        expect(
            formatRatingChange(16)
        ).toBe('+16');
    });

    it('formats negative rating changes', () => {
        expect(
            formatRatingChange(-16)
        ).toBe('-16');
    });

    it('formats unchanged ratings', () => {
        expect(
            formatRatingChange(0)
        ).toBe('0');
    });
});

describe('getPaginationPages', () => {
    it('handles an empty leaderboard', () => {
        expect(
            getPaginationPages(1, 0)
        ).toEqual([]);
    });

    it('returns all pages for a small leaderboard', () => {
        expect(
            getPaginationPages(1, 4)
        ).toEqual([1, 2, 3, 4]);
    });

    it('handles the first page', () => {
        expect(
            getPaginationPages(1, 125)
        ).toEqual([
            1,
            2,
            3,
            4,
            5,
            'ellipsis',
            125,
        ]);
    });

    it('handles a middle page', () => {
        expect(
            getPaginationPages(50, 125)
        ).toEqual([
            1,
            'ellipsis',
            48,
            49,
            50,
            51,
            52,
            'ellipsis',
            125,
        ]);
    });

    it('handles the final page', () => {
        expect(
            getPaginationPages(125, 125)
        ).toEqual([
            1,
            'ellipsis',
            121,
            122,
            123,
            124,
            125,
        ]);
    });
});

describe('getMonthStartUtc', () => {
    it('returns the first day of the current month', () => {
        const result = new Date(
            getMonthStartUtc()
        );

        expect(
            result.getUTCDate()
        ).toBe(1);

        expect(
            result.getUTCHours()
        ).toBe(0);

        expect(
            result.getUTCMinutes()
        ).toBe(0);
    });
});