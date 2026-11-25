import type {
    ButtonHTMLAttributes,
    ReactNode,
} from 'react';

import { Spinner } from './Spinner';
import { cn } from '@/lib/utils/cn';

export type ButtonVariant =
    | 'primary'
    | 'secondary'
    | 'outline'
    | 'ghost'
    | 'danger';

export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps
    extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    isLoading?: boolean;
    fullWidth?: boolean;
    leftIcon?: ReactNode;
    rightIcon?: ReactNode;
}

const variants: Record<ButtonVariant, string> = {
    primary:
        'bg-arena-cyan text-slate-950 hover:bg-cyan-300 ' +
        'shadow-[0_0_18px_rgba(0,220,245,0.25)]',

    secondary:
        'bg-arena-purple text-white hover:brightness-110',

    outline:
        'border border-arena-border bg-slate-900/70 ' +
        'text-white hover:border-arena-cyan hover:bg-slate-800',

    ghost:
        'bg-red-600 text-slate-200 hover:bg-red-500',

    danger:
        'bg-red-600 text-white hover:bg-red-500',
};

const sizes: Record<ButtonSize, string> = {
    sm: 'min-h-9 px-3 text-sm',
    md: 'min-h-11 px-5 text-sm',
    lg: 'min-h-12 px-6 text-base',
};

export function Button({
    variant = 'primary',
    size = 'md',
    isLoading = false,
    fullWidth = false,
    leftIcon,
    rightIcon,
    disabled,
    className,
    children,
    type = 'button',
    ...props
}: ButtonProps) {
    const isDisabled = disabled || isLoading;

    return (
        <button
            type={type}
            disabled={isDisabled}
            aria-busy={isLoading}
            data-variant={variant}
            data-size={size}
            className={cn(
                'ink-button',
                'inline-flex items-center justify-center gap-2',
                'rounded-xl font-semibold',
                'transition-all duration-200',
                'focus-visible:outline-2',
                'focus-visible:outline-offset-2',
                'focus-visible:outline-arena-cyan',
                'disabled:cursor-not-allowed',
                'disabled:opacity-50',
                'active:scale-[0.98]',
                variants[variant],
                sizes[size],
                fullWidth && 'w-full',
                className
            )}
            {...props}
        >
            {isLoading ? (
                <Spinner size="sm" />
            ) : (
                leftIcon && (
                    <span aria-hidden="true">
                        {leftIcon}
                    </span>
                )
            )}

            {children}

            {!isLoading && rightIcon && (
                <span aria-hidden="true">
                    {rightIcon}
                </span>
            )}
        </button>
    );
}
