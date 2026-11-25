import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router';
import {
    UserRound,
    Mail,
    LockKeyhole,
    UserRoundPlus,
    LogIn,
} from 'lucide-react';
import { Button, TextField } from '@/components/ui';
import { toApiError } from '@/lib/api/apiError';
import { useRegister } from '../hooks/useRegister';
import { registerSchema, type RegisterFormValues } from '../schemas/registerSchema';
import { PasswordField } from './PasswordField';

export function RegisterForm() {
    const navigate = useNavigate();
    const registration = useRegister();

    const {
        register,
        handleSubmit,
        setError,
        formState: { errors },
    } = useForm<RegisterFormValues>({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            userName: '',
            email: '',
            password: '',
            confirmPassword: '',
        },
    });

    const onSubmit = handleSubmit(async (values) => {
        try {
            await registration.mutateAsync({
                userName: values.userName,
                email: values.email,
                password: values.password,
            });

            navigate('/lobby', {
                replace: true,
            });
        } catch (error) {
            const apiError = toApiError(error);

            const fieldNames = [
                'userName',
                'email',
                'password',
            ] as const;

            for (const fieldName of fieldNames) {
                const message =
                    apiError.fieldErrors[fieldName]?.[0];

                if (message) {
                    setError(fieldName, {
                        type: 'server',
                        message,
                    });
                }
            }
        }
    });

    return (
        <form
            onSubmit={onSubmit}
            noValidate
            className="ink-auth__form space-y-4"
        >
            <TextField
                label="Username"
                labelIcon={<UserRound size={18} />}
                placeholder="Choose a username"
                autoComplete="username"
                error={errors.userName?.message}
                {...register('userName')}
            />

            <TextField
                label="Email Address"
                labelIcon={<Mail size={18} />}
                type="email"
                placeholder="Enter your email"
                autoComplete="email"
                error={errors.email?.message}
                {...register('email')}
            />

            <PasswordField
                label="Password"
                labelIcon={<LockKeyhole size={18} />}
                placeholder="Create a password"
                autoComplete="new-password"
                hint="At least 8 characters"
                error={errors.password?.message}
                {...register('password')}
            />

            <PasswordField
                label="Confirm Password"
                labelIcon={<LockKeyhole size={18} />}
                placeholder="Repeat your password"
                autoComplete="new-password"
                error={errors.confirmPassword?.message}
                {...register('confirmPassword')}
            />

            {registration.isError && (
                <p
                    role="alert"
                    className="ink-auth__error"
                >
                    {toApiError(registration.error).message}
                </p>
            )}

            <Button
                type="submit"
                size="lg"
                fullWidth
                isLoading={registration.isPending}
                leftIcon={<UserRoundPlus size={22} />}
                className="ink-auth__primary"
            >
                Create Account
            </Button>

            <div className="ink-auth__divider">
                <span>or</span>
            </div>

            <Link
                to="/login"
                className="ink-auth__secondary"
            >
                <LogIn
                    size={22}
                    aria-hidden="true"
                />

                Log In
            </Link>
        </form>
    );
}