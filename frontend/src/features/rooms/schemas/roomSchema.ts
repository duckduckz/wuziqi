import { RoomVisibility } from '@/types/api';
import z from 'zod';

export const roomSettingsSchema = z.object({
    name: z.string()
        .trim()
        .min(1, 'Room name is required.')
        .max(100, 'Room name cannot exceed 100 characters.'),

    visibility: z.union([
        z.literal(RoomVisibility.Public),
        z.literal(RoomVisibility.Private),
    ]),

    allowSpectators: z.boolean(),

    password: z.string()
        .max(128, 'Password cannot exceed 128 characters.')
        .nullable()
        .optional(),
}).superRefine((value, context) => {
    if (value.visibility === RoomVisibility.Private) {
        if (!value.password || value.password.length < 8) {
            context.addIssue({
                code: 'custom',
                path: ['password'],
                message: 'Private room password must contain 8–128 characters.',
            });
        }
    }

    if (
        value.visibility === RoomVisibility.Public &&
        Boolean(value.password)
    ) {
        context.addIssue({
            code: 'custom',
            path: ['password'],
            message: 'Public rooms cannot have a password.',
        });
    }
});

export type RoomSettingsValues = z.infer<
    typeof roomSettingsSchema
>;