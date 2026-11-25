
import {
    describe,
    expect,
    it,
} from 'vitest';

import {
    getInkScene,
    getInkTheme,
} from './inkScene';

describe('getInkScene', () => {
    it('uses the lobby scene for standard pages', () => {
        const paths = [
            '/lobby',
            '/play',
            '/friends',
            '/leaderboard',
            '/profile',
            '/settings',
            '/messages',
            '/notifications',
            '/players/user-123',
        ];

        for (const pathname of paths) {
            expect(getInkScene(pathname)).toBe('lobby');
        }
    });

    it('uses the light waiting scene for room pages', () => {
        expect(
            getInkScene('/rooms/room-123')
        ).toBe('waiting');

        expect(
            getInkScene('/rooms/room-123/watch')
        ).toBe('waiting');
    });

    it('uses the dark game scene for active matches', () => {
        expect(
            getInkScene('/games/game-123')
        ).toBe('game');

        expect(
            getInkScene('/ai/match-123')
        ).toBe('game');
    });

    it('maps lobby and waiting scenes to light', () => {
        expect(getInkTheme('lobby')).toBe('light');

        expect(getInkTheme('waiting')).toBe('light');
    });

    it('maps game scenes to dark', () => {
        expect(getInkTheme('game')).toBe('dark');
    });
});
