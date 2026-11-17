import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router';
import { Button, TextField } from '@/components/ui';
import { authApi } from '@/lib/api/authApi';
import { toApiError } from '@/lib/api/apiError';
import { AuthLayout } from '../components/AuthLayout';
import { AuthCard } from '../components/AuthCard';
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from '../schemas/passwordRecoverySchema';

export function ForgotPasswordPage() {
    const [sent, setSent] = useState(false);
    const [requestError, setRequestError] = useState<string | null>(null);

    const [isSubmitting, setIsSubmitting] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<ForgotPasswordFormValues>({
        resolver: zodResolver(forgotPasswordSchema),
        defaultValues: { email: ''},
    });

    const onSubmit = handleSubmit(async (values) => {
        setRequestError(null);
        setIsSubmitting(true);

        try {
            await authApi.forgotPassword({
                email: values.email,
            });

            setSent(true);
        } catch (error) {
            setRequestError(toApiError(error).message);
        } finally {
            setIsSubmitting(false);
        }
    });

    return (
        <AuthLayout>
            <AuthCard
                title='Forgot Password?'
                subtitle='Enter your email to request a password reset.'
            >
                {sent ? (
                    <div className='space-y-6 text-center'>
                        <p role='status' className='text-slate-200'>
                            If this email is registered, you will receive a password reset link.

                        </p>

                        <Link
                            to='/login'
                            className='text-arena-cyan hover:underline'
                        >
                            Back to Login
                        </Link>
                    </div>
                ) : (
                    <form
                        onSubmit={onSubmit}
                        noValidate
                        className='space-y-5'
                    >
                        <TextField 
                            label='Email Address'
                            type='email'
                            placeholder='Enter your email'
                            autoComplete='email'
                            error={errors.email?.message}
                            {...register('email')}
                        />

                        {requestError && (
                            <p role='alert' className='text-sm text-red-300'>
                                {requestError}
                            </p>
                        )}

                        <Button type='submit' fullWidth isLoading={isSubmitting}>
                            Send Reset Link

                        </Button>

                        <div className='text-center'>
                            <Link to='/login' className='text-sm text-arena-cyan hover:underline'>
                                Back to Login
                            </Link>
                        </div>
                    </form>
                )}

            </AuthCard>

        </AuthLayout>
    );
}

