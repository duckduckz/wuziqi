import {z} from 'zod';

export const loginSchema = z.object({
    userNameOrEmail: z  
        .string()
        .trim()
        .min(1, 'Username or email is required.')
        .max(254, 'Username or email is too long.'),

    password: z
        .string()
        .min(1, 'Password is required.'),
});

export type LoginFormValues = z.infer<typeof loginSchema>;