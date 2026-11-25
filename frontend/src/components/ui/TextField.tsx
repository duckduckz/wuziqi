import {useId, type ComponentPropsWithRef, type ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

interface TextFieldProps
    extends Omit<ComponentPropsWithRef<'input'>, 'size'> {
    label: string;
    labelIcon?: ReactNode;
    error?: string;
    hint?: string;
}

export function TextField({
    label,
    labelIcon,
    error,
    hint,
    id,
    className,
    ...props
}: TextFieldProps) {
    const generatedId = useId();
    const inputId = id ?? generatedId;

    const descriptionIds = [
        hint ? `${inputId}-hint` : null,
        error ? `${inputId}-error` : null,
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <div className="flex flex-col gap-2">
            <label
                htmlFor={inputId}
                className="
                    ink-field__label
                    inline-flex items-center gap-2
                    text-sm font-medium text-slate-200
                "
            >
                {labelIcon && (
                    <span aria-hidden="true">
                        {labelIcon}
                    </span>
                )}

                {label}
            </label>

            <input
                {...props}
                id={inputId}
                aria-invalid={Boolean(error)}
                aria-describedby={
                    descriptionIds || undefined
                }
                className={cn(
                    'ink-field__input',
                    'min-h-11 w-full rounded-xl',
                    'border bg-slate-900/75',
                    'px-4 py-2.5 text-sm text-white',
                    'placeholder:text-slate-500',
                    'outline-none transition-colors',
                    'focus:border-arena-cyan',
                    error
                        ? 'border-red-400'
                        : 'border-arena-border',
                    className
                )}
            />

            {hint && (
                <p
                    id={`${inputId}-hint`}
                    className="
                        ink-field__hint
                        text-xs text-slate-400
                    "
                >
                    {hint}
                </p>
            )}

            {error && (
                <p
                    id={`${inputId}-error`}
                    role="alert"
                    className="
                        ink-field__error
                        text-xs text-red-300
                    "
                >
                    {error}
                </p>
            )}
        </div>
    );
}