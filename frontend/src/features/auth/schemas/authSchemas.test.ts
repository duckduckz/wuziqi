import {describe,expect,it} from 'vitest';

import { loginSchema } from './loginSchema';
import { registerSchema } from './registerSchema';

describe('loginSchema', () => {
    it('accepts valid credentials', () => {
        const result = loginSchema.safeParse({
            userNameOrEmail: 'TestPlayer',
            password: 'example-password',
        });

        expect(result.success).toBe(true);
    });

    it('requires username or email', () => {
        const result = loginSchema.safeParse({
            userNameOrEmail: '',
            password: 'password123',
        });

        expect(result.success).toBe(false);
    });
});

describe('registerSchema', () => {
    const validRegistration = {
        userName: 'TestPlayer',
        email: 'player@example.com',
        password: 'password123',
        confirmPassword: 'password123',
    };

    it('accepts valid registration data', () => {
        expect(registerSchema.safeParse(validRegistration).success).toBe(true);
    });

    it('rejects invalid usernames', () => {
        const result = registerSchema.safeParse({
            ...validRegistration,
            userName: 'bad user name!',
        });

        expect(result.success).toBe(false);
    });

    it('rejects passwords shorter than eight characters', () => {
        const result = registerSchema.safeParse({
            ...validRegistration,
            password: 'short',
            confirmPassword: 'short',
        });

        expect(result.success).toBe(false);
    });

    it('rejects mismatched passwords', () => {
        const result = registerSchema.safeParse({
            ...validRegistration,
            confirmPassword: 'different-password',
        });

        expect(result.success).toBe(false);
    });
});
