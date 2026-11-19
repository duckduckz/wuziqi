import axios from 'axios';
import type { ApiProblemDetails } from '../../types/api/common';

export interface ApiErrorOptions {
    status: number | null;
    code: string;
    message: string;
    traceId?: string;
    fieldErrors?: Record<string, string[]>;
    retryAfterSeconds?: number;
}

export class ApiError extends Error {
    readonly status: number | null;
    readonly code: string;
    readonly traceId?: string;
    readonly fieldErrors: Record<string, string[]>;
    readonly retryAfterSeconds?: number;

    constructor(options: ApiErrorOptions) {
        super(options.message);

        this.name = 'ApiError';
        this.status = options.status;
        this.code = options.code;
        this.traceId = options.traceId;
        this.fieldErrors = options.fieldErrors ?? {};
        this.retryAfterSeconds = options.retryAfterSeconds;
    }
}

 // to check backend error codes.
 
const errorMessages: Record<string, string> = {
    INVALID_CREDENTIALS:
        'Incorrect username, email, or password.',

    ACCOUNT_LOCKED:
        'Your account is temporarily locked.',

    USERNAME_TAKEN:
        'This username is already taken.',

    EMAIL_TAKEN:
        'This email is already registered.',

    WEAK_PASSWORD:
        'Please choose a stronger password.',

    REFRESH_TOKEN_EXPIRED:
        'Your session has expired. Please log in again.',

    REFRESH_TOKEN_INVALID:
        'Your session is invalid. Please log in again.',

    REFRESH_TOKEN_REVOKED:
        'Your session has ended. Please log in again.',

    ROOM_FULL:
        'This room is already full.',

    ROOM_NOT_FOUND:
        'This room no longer exists.',

    ROOM_NOT_JOINABLE:
        'This room cannot be joined right now.',

    ALREADY_IN_ROOM:
        'You are already in a room.',

    INVALID_ROOM_PASSWORD:
        'The room password is incorrect.',

    ROOM_PASSWORD_REQUIRED:
        'A password is required to join this room.',

    NOT_YOUR_TURN:
        'Wait for your turn before placing a stone.',

    CELL_OCCUPIED:
        'There is already a stone at that position.',

    MOVE_CONFLICT:
        'Another move was recorded. Please refresh the game.',

    CONCURRENCY_CONFLICT:
        'The data changed. Reload and try again.',

    VALIDATION_FAILED:
        'Please check the entered information.',

    COOKIE_ORIGIN_FORBIDDEN:
        'This authentication request came from an unapproved origin.',


    GAME_ALREADY_FINISHED:
        'This game has already finished.',

    GAME_ROOM_NOT_PLAYING:
        'The room is no longer in playing status.',

    NOT_GAME_PLAYER:
        'Only players in this match can place stones.',

    INVALID_BOARD_POSITION:
        'Please choose a valid board intersection.',

    NOT_ALLOWED_TO_SPECTATE:
        'You do not have permission to spectate this game.',

};

function isProblemDetails(value: unknown): value is ApiProblemDetails {
    return (
        typeof value === 'object' && value !== null && !Array.isArray(value)
    );
}

function getStatusMessage(status: number): string {
    switch (status) {
        case 400:
            return 'Please check your request.';
        case 401:
            return 'Please log in to continue.';
        case 403:
            return 'You do not have permission to do that.';
        case 404:
            return 'The requested resource was not found.';
        case 409:
            return 'The request conflicts with the current state.';
        case 429:
            return 'Too many requests. Please try again later.';
        case 500:
            return 'An unexpected server error occurred.';
        case 502:
        case 503:
        case 504:
            return 'The server is temporarily unavailable.';
        default:
            return 'The request could not be completed.';
    }
}

function getRetryAfterSeconds(value: unknown): number | undefined {
    if (typeof value !== 'string') {
        return undefined;
    }

    const seconds = Number(value);

    if (Number.isFinite(seconds) && seconds >= 0) {
        return seconds;
    }

    const retryDate = Date.parse(value);

    if (Number.isNaN(retryDate)) {
        return undefined;
    }

    return Math.max(
        0,
        Math.ceil((retryDate - Date.now()) / 1000)
    );
}


// convert axios, HTTP, and unexpected errors into  frontend error type.

export function toApiError(error: unknown): ApiError {
    if (error instanceof ApiError) {
        return error;
    }

    if (axios.isCancel(error)) {
        return new ApiError({
            status: null,
            code: 'REQUEST_CANCELED',
            message: 'The request was canceled.',
        });
    }

    if (axios.isAxiosError(error)) {
        const status = error.response?.status ?? null;
        const rawData: unknown = error.response?.data;

        const problem = isProblemDetails(rawData) ? rawData : null;

        if (status === null) {
            return new ApiError({
                status: null,
                code: 'NETWORK_ERROR',
                message:
                'Unable to connect to the server. Check your connection.',
            });
        }

        const code =
        typeof problem?.code === 'string' ? problem.code : `HTTP_${status}`;

        const message = errorMessages[code] ?? (typeof problem?.detail === 'string'
            ? problem.detail : getStatusMessage(status));

        const retryAfterSeconds = getRetryAfterSeconds(
            error.response?.headers?.['retry-after']
        );

        return new ApiError({
            status,
            code,
            message,
            traceId: typeof problem?.traceId === 'string' ? problem.traceId : undefined,
            fieldErrors: problem?.errors ?? {},
            retryAfterSeconds,
        });
    }

    return new ApiError({
        status: null,
        code: 'UNEXPECTED_CLIENT_ERROR',
        message: 'An unexpected error occurred.',
    });
}