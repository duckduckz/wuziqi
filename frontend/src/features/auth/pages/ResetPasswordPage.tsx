import { useState } from 'react';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import {
  Link,
  useSearchParams,
} from 'react-router';

import { Button } from '@/components/ui';

import { authApi } from '@/lib/api/authApi';
import { toApiError } from '@/lib/api/apiError';

import { AuthLayout } from '../components/AuthLayout';
import { AuthCard } from '../components/AuthCard';
import { PasswordField } from '../components/PasswordField';
import { ResetPasswordPage } from '@/features/auth/pages/ResetPasswordPage';
import { ResetPasswordFormValues } from '../schemas/passwordRecoverySchema';

import {
  resetPasswordSchema,
  type ResetPasswordFormValues,
} from '../schemas/passwordRecoverySchema';

export function ResetPasswordPage() {
    const [searchParams] = useSearchParams();
    const email = searchParams.get('email');
    const token = searchParams.get('token');
    const [success, setSuccess] = useState(false);
    const [requestError, setRequestError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },

    } = useForm<ResetPasswordFormValues>({
        resolver: zodResolver(resetPasswordSchema),
        defaultValues: {
            newPassword: '',
            confirmPassword: '',
        },
    });

    const onSubmit = handleSubmit(async (values) => {
        if (!email || !token) {
            return;
        }

        setRequestError(null);
        setIsSubmitting(true);

        try {
            await authApi.resetPassword({
                email,
                token,
                newPassword: values.newPassword,
            });

            setSuccess(true);
        } catch (error) {
            setRequestError(toApiError(error).message);
        } finally {
            setIsSubmitting(false);
        }
    });

    return (
        <AuthLayout>
            <AuthCard title='Reset Your Password' subtitle='Choose a new password for your account.'>
                {!email || !token ? (
                    <div className='space-y-5 text-center'>
                        <p role='alert' className='text-red-300'>
                            This reset link is incomplete or invalid.
                        </p>

                        <Link
                            to='/forgot-password'
                            className='text-arena-cyan hover:underline'
                        >
                            Request a New Reset Link
                        </Link>
                    </div>    
                ) : success ? (
                    <div className='space-y-5 text-center'>
                        <p role="status" className="text-emerald-300">
                            Your password has been reset successfully.
                        </p>

                        <Link 
                            to="/login" 
                            replace="" 
                            className="text-arena-cyan hover:underline"
                        >
                            Return to Login
                        </Link>
                    </div>
                ) : (
                    <form
                        onSubmit={onSubmit}
                        noValidate
                        className='space-y-5'
                    >
                        <PasswordField
                            label="New Password"
                            autoComplete="new-password"
                            placeholder="Enter a new password"
                            error={errors.newPassword?.message}
                            {...register('newPassword')}
                        />

                        <PasswordField
                            label="Confirm New Password"
                            autoComplete="new-password"
                            placeholder="Confirm your new password"
                            error={errors.confirmPassword?.message}
                            {...register('confirmPassword')}
                        />

                        {requestError && (
                            <p role='alert' className="text-sm text-red-300">
                                {requestError}
                            </p>
                        )}

                        <Button
                            type='submit'
                            fullWidth
                            isLoading={isSubmitting}
                        >
                            Reset Password
                        </Button>
                    </form>
                )}
            
            </AuthCard>
        </AuthLayout>
    );
}
