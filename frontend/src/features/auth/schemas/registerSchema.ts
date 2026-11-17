import { z } from 'zod';

export const registerSchema = z
    .object({
        userName: z
            .string()
            .trim()
            .min(3, 'Username must contain at least 3 characters.')
            .max(30, 'Username cannot exceed 30 characters.')
            .regex(
                /^[a-zA-Z0-9_]+$/,
                'Use only letters, numbers, and underscores.'
            ),

        email: z
            .string()
            .trim()
            .email('Enter a valid email address.')
            .max(254, 'Email cannot exceed 254 characters.'),

        password: z
            .string()
            .min(8, 'Password must contain at least 8 characters.')
            .max(128, 'Password cannot exceed 128 characters.'),

        confirmPassword: z.string().min(
            1,
            'Please confirm your password.'
        ),
    })
    .refine(
        (data) => data.password === data.confirmPassword,
        {
            message: 'Passwords do not match.',
            path: ['confirmPassword'],
        }
    );

export type RegisterFormValues = z.infer<typeof registerSchema>;
