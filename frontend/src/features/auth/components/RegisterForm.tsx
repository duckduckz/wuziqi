import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router';
import { Button, TextField } from '@/components/ui';
import { toApiError } from '@/lib/api/apiError';
import { useRegister } from '../hooks/useRegister';
import { registerSchema, type RegisterFormValues } from '../schemas/registerSchema';
import { PasswordField } from './PasswordField';

export function RegisterForm() {
    const navigate = useNavigate();
    const registration = useRegister();
    const { register, handleSubmit, setError, formState: { errors }} = useForm<RegisterFormValues>({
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
                const message = apiError.fieldErrors[fieldName]?.[0];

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
            className='space-y-4'
        >
            <TextField
                label="Username"
                placeholder="Choose a username"
                autoComplete="username"
                error={errors.userName?.message}
                {...register('userName')}               
            />

            <TextField
                label="Email Address"
                type="email"
                placeholder="Enter your email"
                autoComplete="email"
                error={errors.email?.message}
                {...register('email')}
            />

            <PasswordField
                label="Password"
                placeholder="Create a password"
                autoComplete="new-password"
                hint="At least 8 characters"
                error={errors.password?.message}
                {...register('password')}
            />

            <PasswordField
                label="Confirm Password"
                placeholder="Repeat your password"
                autoComplete="new-password"
                error={errors.confirmPassword?.message}
                {...register('confirmPassword')}
            />

            {registration.isError && (
                <p
                    role="alert"
                    className="
                        rounded-xl border border-red-400/40
                        bg-red-950/40 p-3 text-sm
                        text-red-200
                    "
                >
                    {toApiError(registration.error).message}
                </p>
            )}

            <Button
                type='submit'
                size='lg'
                fullWidth
                isLoading={registration.isPending}
            >
                Create Account
            </Button>

            <div className='flex items-center gap-4 py-1'>
                <div className="h-px flex-1 bg-white/20" />
                <span className="text-sm text-slate-400">
                    or
                </span>
                <div className="h-px flex-1 bg-white/20" />
            </div>

            <Link
                to="/login"
                className="
                    flex min-h-12 items-center justify-center
                    rounded-xl border border-cyan-400
                    font-semibold text-white
                    transition-colors hover:bg-cyan-400/10
                "            
            >
                Log In
            </Link>

        </form>
    );

}