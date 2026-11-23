import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useLocation, useNavigate } from 'react-router';
import {
    Mail,
    LockKeyhole,
    Play,
    UserRoundPlus,
} from 'lucide-react';
import { Button, TextField } from '@/components/ui';
import { ApiError, toApiError } from '@/lib/api/apiError';
import { useLogin } from '../hooks/useLogin';
import { loginSchema, type LoginFormValues } from '../schemas/loginSchema';
import { PasswordField } from './PasswordField';

export function LoginForm() {
    const navigate = useNavigate();
    const location = useLocation();
    const login = useLogin();

    const {
        register,
        handleSubmit,
        setError,
        formState: { errors },
    } = useForm<LoginFormValues>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            userNameOrEmail: '',
            password: '',
        },
    });

    const onSubmit = handleSubmit(async (values) => {
        try {
            await login.mutateAsync(values);

            const state = location.state as {
                from?: string;
            } | null;

            const requestedPath = state?.from;

            const destination =
                requestedPath?.startsWith('/') &&
                !requestedPath.startsWith('//') &&
                !requestedPath.startsWith('/\\')
                    ? requestedPath
                    : '/lobby';

            navigate(destination, {
                replace: true,
            });
        } catch (error) {
            const apiError = toApiError(error);

            if (apiError instanceof ApiError) {
                const usernameError =
                    apiError.fieldErrors.userNameOrEmail?.[0];

                const passwordError =
                    apiError.fieldErrors.password?.[0];

                if (usernameError) {
                    setError('userNameOrEmail', {
                        type: 'server',
                        message: usernameError,
                    });
                }

                if (passwordError) {
                    setError('password', {
                        type: 'server',
                        message: passwordError,
                    });
                }
            }
        }
    });

    return (
        <form
            onSubmit={onSubmit}
            noValidate
            className="ink-auth__form space-y-5"
        >
            <TextField
                label="Email or Username"
                labelIcon={<Mail size={18} />}
                placeholder="Enter email or username"
                autoComplete="username"
                error={errors.userNameOrEmail?.message}
                {...register('userNameOrEmail')}
            />

            <PasswordField
                label="Password"
                labelIcon={<LockKeyhole size={18} />}
                placeholder="Enter your password"
                autoComplete="current-password"
                error={errors.password?.message}
                {...register('password')}
            />

            <div className="flex justify-end">
                <Link
                    to="/forgot-password"
                    className="ink-auth__forgot"
                >
                    Forgot password?
                </Link>
            </div>

            {login.isError && (
                <p
                    role="alert"
                    className="ink-auth__error"
                >
                    {toApiError(login.error).message}
                </p>
            )}

            <Button
                type="submit"
                size="lg"
                fullWidth
                isLoading={login.isPending}
                leftIcon={<Play size={22} />}
                className="ink-auth__primary"
            >
                Log In
            </Button>

            <div className="ink-auth__divider">
                <span>or</span>
            </div>

            <Link
                to="/register"
                className="ink-auth__secondary"
            >
                <UserRoundPlus
                    size={22}
                    aria-hidden="true"
                />

                Create a New Account
            </Link>
        </form>
    );
}