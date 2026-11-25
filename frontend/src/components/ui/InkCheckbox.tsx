import { useId, type ComponentPropsWithRef, type ReactNode } from 'react';

import { cn } from '@/lib/utils/cn';

interface InkCheckboxProps
    extends Omit<ComponentPropsWithRef<'input'>, 'type'> {
    label: ReactNode;
}

export function InkCheckbox({
    label,
    id,
    className,
    ...props
}: InkCheckboxProps) {
    const generatedId = useId();
    const checkboxId = id ?? generatedId;

    return (
        <label
            htmlFor={checkboxId}
            className="
                inline-flex items-center
                gap-2 text-sm text-ink-panel-text
            "
        >
            <input
                {...props}
                id={checkboxId}
                type="checkbox"
                className={cn(
                    'ink-checkbox',
                    className
                )}
            />

            <span>{label}</span>
        </label>
    );
}