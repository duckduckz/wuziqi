import {
    describe,
    expect,
    it,
} from 'vitest';

import { RoomVisibility } from '@/types/api';

import { roomSettingsSchema } from './roomSchema';

describe('roomSettingsSchema', () => {
    const validRoom = {
        name: 'Night Match',
        visibility: RoomVisibility.Public,
        allowSpectators: true,
        password: null,
    };

    it('accepts valid public room settings', () => {
        const result = roomSettingsSchema.safeParse(validRoom);

        expect(result.success).toBe(true);
    });

    it('rejects an empty room name', () => {
        const result = roomSettingsSchema.safeParse({
            ...validRoom,
            name: '   ',
        });

        expect(result.success).toBe(false);
    });

    it('trims surrounding whitespace from the name', () => {
        const result = roomSettingsSchema.safeParse({
            ...validRoom,
            name: '  Casual Game  ',
        });

        expect(result.success).toBe(true);

        if (result.success) {
            expect(result.data.name).toBe('Casual Game');
        }
    });

    it('rejects a room name longer than 100 characters', () => {
        const result = roomSettingsSchema.safeParse({
            ...validRoom,
            name: 'A'.repeat(101),
        });

        expect(result.success).toBe(false);
    });

    it('requires a password for private rooms', () => {
        const result = roomSettingsSchema.safeParse({
            ...validRoom,
            visibility: RoomVisibility.Private,
            password: null,
        });

        expect(result.success).toBe(false);
    });

    it('rejects a short private room password', () => {
        const result = roomSettingsSchema.safeParse({
            ...validRoom,
            visibility: RoomVisibility.Private,
            password: '1234567',
        });

        expect(result.success).toBe(false);
    });

    it('accepts a valid private room password', () => {
        const result = roomSettingsSchema.safeParse({
            ...validRoom,
            visibility: RoomVisibility.Private,
            password: '12345678',
        });

        expect(result.success).toBe(true);
    });

    it('rejects passwords on public rooms', () => {
        const result = roomSettingsSchema.safeParse({
            ...validRoom,
            password: 'secret123',
        });

        expect(result.success).toBe(false);
    });
});
