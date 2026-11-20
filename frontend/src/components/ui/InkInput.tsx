import type { ComponentPropsWithRef } from 'react';

import { cn } from '@/lib/utils/cn';

interface InkInputProps
    extends ComponentPropsWithRef<'input'> {
    label: string;
}

export function InkInput({
    label,
    className,
    ...props
}: InkInputProps) {
    return (
        <input
            {...props}
            aria-label={label}
            className={cn(
                'ink-bare-input',
                'px-3 py-2 text-sm',
                className
            )}
        />
    );
}