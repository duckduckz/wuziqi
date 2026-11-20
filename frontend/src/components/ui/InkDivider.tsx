import type { HTMLAttributes } from 'react';

import { cn } from '@/lib/utils/cn';

type DividerVariant =
    | 'line'
    | 'diamond'
    | 'brush';

interface InkDividerProps
    extends HTMLAttributes<HTMLDivElement> {
    variant?: DividerVariant;
}

export function InkDivider({
    variant = 'line',
    className,
    ...props
}: InkDividerProps) {
    if (variant === 'brush') {
        return (
            <div
                aria-hidden="true"
                className={cn('ink-divider', className)}
                {...props}
            >
                <svg
                    viewBox="0 0 360 12"
                    preserveAspectRatio="none"
                    className="h-3 w-full"
                >
                    <path
                        d="
                            M 3 5
                            Q 70 2 140 5
                            Q 230 7 355 4
                            L 326 7
                            Q 160 9 14 7
                            Z
                        "
                        fill="currentColor"
                        opacity="0.55"
                    />
                </svg>
            </div>
        );
    }

    return (
        <div
            aria-hidden="true"
            className={cn('ink-divider', className)}
            {...props}
        >
            <span className="ink-divider__line" />

            {variant === 'diamond' && (
                <>
                    <span className="ink-divider__diamond" />
                    <span className="ink-divider__line" />
                </>
            )}
        </div>
    );
}