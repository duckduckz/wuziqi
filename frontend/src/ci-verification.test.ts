import { describe, expect, it } from 'vitest';

describe('ci verification', () => {
    it('demonstrates that ci detects a failing test', () => {
        expect(true).toBe(false);
    });
});