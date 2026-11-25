import { useId, type ComponentPropsWithRef } from 'react';

import { cn } from '@/lib/utils/cn';

interface InkSelectProps
    extends ComponentPropsWithRef<'select'> {
    label: string;
    hideLabel?: boolean;
}

export function InkSelect({
    label,
    hideLabel = false,
    id,
    className,
    children,
    ...props
}: InkSelectProps) {
    const generatedId = useId();
    const selectId = id ?? generatedId;

    return (
        <div className="flex flex-col gap-2">
            <label
                htmlFor={selectId}
                className={cn(
                    'text-sm font-medium text-ink-panel-text',
                    hideLabel && 'sr-only'
                )}
            >
                {label}
            </label>

            <select
                {...props}
                id={selectId}
                className={cn(
                    'ink-select',
                    'px-3 py-2 text-sm',
                    className
                )}
            >
                {children}
            </select>
        </div>
    );
}