import type { Guid, IsoDateTime } from './common';

export interface RegisterRequest {
    userName: string;
    email: string;
    password: string;
}

export interface LoginRequest {
    userNameOrEmail: string;
    password: string;
}

export interface AuthUser {
    id: Guid;
    userName: string;
    email: string;
    roles: string[];
}

export interface AuthResponse {
    user: AuthUser;
    accessToken: string;
    expiresAt: IsoDateTime;
}

export interface ForgotPasswordRequest {
    email: string;
}

export interface ResetPasswordRequest {
    email: string;
    token: string;
    newPassword: string;
}