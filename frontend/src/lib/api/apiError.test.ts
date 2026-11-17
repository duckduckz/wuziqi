import { AxiosError, AxiosHeaders, type AxiosResponse } from 'axios';
import { describe, expect, it } from 'vitest';

import { ApiError, toApiError } from './apiError';

function createAxiosError(status: number, data: unknown): AxiosError {
    const response: AxiosResponse = {
        status,
        statusText: 'Error',
        data,
        headers: {},
        config: {
        headers: new AxiosHeaders(),
        },
    };

    return new AxiosError(
        'Request failed',
        'ERR_BAD_RESPONSE',
        response.config,
        undefined,
        response
    );
}

describe('toApiError', () => {
    it('preserves backend error codes', () => {
        const error = createAxiosError(409, {
            status: 409,
            code: 'ROOM_FULL',
            detail: 'The room is full.',
            traceId: 'test-trace',
        });

        const result = toApiError(error);

        expect(result).toBeInstanceOf(ApiError);
        expect(result.status).toBe(409);
        expect(result.code).toBe('ROOM_FULL');
        expect(result.traceId).toBe('test-trace');
        expect(result.message).toBe(
        'This room is already full.'
        );
    });

    it('preserves validation field errors', () => {
        const error = createAxiosError(400, {
            status: 400,
            code: 'VALIDATION_FAILED',
            errors: {
                Email: ['Invalid email address.'],
            },
        });

        const result = toApiError(error);

        expect(result.fieldErrors.Email).toEqual(['Invalid email address.']);
    });

    it('handles HTTP errors without a JSON body', () => {
        const error = createAxiosError(503, null);

        const result = toApiError(error);

        expect(result.status).toBe(503);
        expect(result.code).toBe('HTTP_503');
    });

    it('does not wrap an existing ApiError again', () => {
        const error = new ApiError({
            status: 403,
            code: 'FORBIDDEN',
            message: 'Not allowed.',
        });

        expect(toApiError(error)).toBe(error);
    });
});
