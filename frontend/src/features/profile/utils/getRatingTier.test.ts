import { describe, expect, it } from 'vitest';

import { getRatingTier } from './getRatingTier';

describe('getRatingTier', () => {
    it('returns unranked before the first match', () => {
        expect(getRatingTier(1200, 0))
            .toBe('Unranked');
    });

    it.each([
        [999, 'Bronze'],
        [1000, 'Silver'],
        [1199, 'Silver'],
        [1200, 'Gold'],
        [1400, 'Platinum'],
        [1600, 'Diamond III'],
        [1670, 'Diamond II'],
        [1740, 'Diamond I'],
        [1800, 'Master'],
        [2000, 'Grandmaster'],
    ])(
        'returns the expected tier for rating %i',
        (rating, expected) => {
            expect(getRatingTier(rating, 10))
                .toBe(expected);
        }
    );
});