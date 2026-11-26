import { describe, expect, it } from 'vitest';

import { getHistoryDateRange } from './getHistoryDateRange';

describe('getHistoryDateRange', () => {
    it('returns no filters for all time', () => {
        expect(
            getHistoryDateRange('all', '')
        ).toEqual({});
    });

    it('returns the boundaries of a specific day', () => {
        expect(
            getHistoryDateRange(
                'day',
                '2026-11-19'
            )
        ).toEqual({
            from: new Date(
                2026,
                10,
                19
            ).toISOString(),

            to: new Date(
                2026,
                10,
                20
            ).toISOString(),
        });
    });

    it('returns the boundaries of a month', () => {
        expect(
            getHistoryDateRange(
                'month',
                '2026-11'
            )
        ).toEqual({
            from: new Date(
                2026,
                10,
                1
            ).toISOString(),

            to: new Date(
                2026,
                11,
                1
            ).toISOString(),
        });
    });

    it('returns the boundaries of a year', () => {
        expect(
            getHistoryDateRange(
                'year',
                '2026'
            )
        ).toEqual({
            from: new Date(
                2026,
                0,
                1
            ).toISOString(),

            to: new Date(
                2027,
                0,
                1
            ).toISOString(),
        });
    });

    it('handles a leap year', () => {
        expect(
            getHistoryDateRange(
                'day',
                '2028-02-29'
            )
        ).toEqual({
            from: new Date(
                2028,
                1,
                29
            ).toISOString(),

            to: new Date(
                2028,
                2,
                1
            ).toISOString(),
        });
    });

    it('rejects an invalid date', () => {
        expect(
            getHistoryDateRange(
                'day',
                '2026-02-30'
            )
        ).toEqual({});
    });

    it('rejects an invalid month', () => {
        expect(
            getHistoryDateRange(
                'month',
                '2026-13'
            )
        ).toEqual({});
    });

    it('handles a month crossing into the next year', () => {
        expect(
            getHistoryDateRange(
                'month',
                '2026-12'
            )
        ).toEqual({
            from: new Date(
                2026,
                11,
                1
            ).toISOString(),

            to: new Date(
                2027,
                0,
                1
            ).toISOString(),
        });
    });
});