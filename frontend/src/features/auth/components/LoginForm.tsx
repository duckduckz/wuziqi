import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useLocation, useNavigate } from 'react-router';
import { Button, TextField } from '@/components/ui';
import { ApiError, toApiError } from '@/lib/api/apiError';
import { useLogin } from '../hooks/useLogin';
import { loginSchema, type LoginFormValues } from '../schemas/loginSchema';
import { PasswordField } from './PasswordField';

export function LoginForm() {
    const navigate = useNavigate();
    const location = useLocation();
    const login = useLogin();

    const {register, handleSubmit, setError, formState: { errors }} = useForm<LoginFormValues>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            userNameOrEmail: '',
            password:'',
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
                !requestedPath.startsWith('/\\') ? requestedPath : '/lobby';
            
            navigate(destination, {replace: true});
        } catch (error) {
            const apiError = toApiError(error);

            if (apiError instanceof ApiError) {
                const usernameError = apiError.fieldErrors.userNameOrEmail?.[0];
                const passwordError = apiError.fieldErrors.password?.[0];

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
            className='space-y-5'
        >
            <TextField 
                label='Emal or Username'
                placeholder='Enter email or username'
                autoComplete='username'
                error={errors.userNameOrEmail?.message}
                {...register('userNameOrEmail')}
            />

            <PasswordField
                label='Password'
                placeholder='Enter your password'
                autoComplete='current-password'
                error={errors.password?.message}
                {...register('password')}
            />

            <div className='flex justify-end'>
                <Link 
                    to='/forgot-password'
                    className="
                        text-sm text-arena-cyan
                        hover:underline
                    "
                >
                    Forgot password?
                </Link>
            </div>

            {login.isError && (
                <p
                    role='alert'
                    className="
                        rounded-xl border border-red-400/40
                        bg-red-950/40 p-3 text-sm
                        text-red-200                    
                    "       
                >
                    {toApiError(login.error).message}
                </p>
            )}

            <Button
                type="submit"
                fullWidth
                size="lg"
                isLoading={login.isPending}
            >
                Log In
            </Button>

            <div className='flex items-center gap-4 py-1'>
                <div className="h-px flex-1 bg-white/20" />
                <span className="text-sm text-slate-400"> or </span>

                <div className="h-px flex-1 bg-white/20" />
            </div>

            <Link to="/register"
                className="
                    flex min-h-12 items-center justify-center
                    rounded-xl border border-cyan-400
                    text-center font-semibold text-white
                    transition-colors
                    hover:bg-cyan-400/10                
                "
            >
                Create a New Account
            </Link>
        </form>
    );
}