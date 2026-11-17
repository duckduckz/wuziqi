
import { z } from 'zod';

export const forgotPasswordSchema = z.object({
    email: z
        .string()
        .trim()
        .email('Enter a valid email address.')
        .max(256, 'Email address is too long.'),
});

export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
    .object({
        newPassword: z
            .string()
            .min(8, 'Password must contain at least 8 characters.')
            .max(128, 'Password cannot exceed 128 characters.'),

        confirmPassword: z
            .string()
            .min(1, 'Please confirm your password.'),
    })
    .refine(
        (values) => values.newPassword === values.confirmPassword,
        {
            message: 'Passwords do not match.',
            path: ['confirmPassword'],
        }
    );

export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;
