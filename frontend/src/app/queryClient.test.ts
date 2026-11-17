import { describe, expect, it} from 'vitest';
import { ApiError } from '@/lib/api/apiError';
import { shouldRetryQuery } from './queryClient';

function createError(status: number | null) {
    return new ApiError({
        status,
        code:
        status === null
            ? 'NETWORK_ERROR'
            : `HTTP_${status}`,
        message: 'Test error',
    });
}

    describe('shouldRetryQuery', () => {
        it('retries temporary server failures', () => {
            expect(
                shouldRetryQuery(0, createError(503))
            ).toBe(true);
        });

        it('does not retry validation errors', () => {
            expect(
                shouldRetryQuery(0, createError(400))
            ).toBe(false);
        });

        it('does not retry conflicts', () => {
            expect(
                shouldRetryQuery(0, createError(409))
            ).toBe(false);
        });

        it('does not retry rate-limited requests', () => {
            expect(
                shouldRetryQuery(0, createError(429))
            ).toBe(false);
        });

        it('stops retrying after two failures', () => {
            expect(
                shouldRetryQuery(2, createError(503))
            ).toBe(false);
        });
});
