import { describe, expect, it } from 'vitest';
import { getRoomArtwork } from './roomArtwork';

describe('getRoomArtwork', () => {
    it('returns the same artwork for the same room ID', () => {
        const roomId =
            'a341d720-cfa1-4cc0-901e-336abe62fa22';

        const first = getRoomArtwork(roomId);
        const second = getRoomArtwork(roomId);

        expect(first).toEqual(second);
    });

    it('always returns a valid illustration theme', () => {
        const artwork = getRoomArtwork(
            '19aee688-9339-4b7d-95c0-73443ab2442b'
        );

        expect(artwork.gradient).toBeTruthy();
        expect(artwork.icon).toBeDefined();
    });
});