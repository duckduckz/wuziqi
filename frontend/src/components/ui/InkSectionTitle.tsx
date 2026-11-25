import type { ReactNode } from 'react';

import { cn } from '@/lib/utils/cn';

interface InkSectionTitleProps {
    children: ReactNode;
    className?: string;
}

export function InkSectionTitle({
    children,
    className,
}: InkSectionTitleProps) {
    return (
        <h3
            className={cn(
                'ink-section-title',
                className
            )}
        >
            <svg
                className="ink-section-title__brush"
                viewBox="0 0 360 64"
                preserveAspectRatio="none"
                aria-hidden="true"
            >
                <path
                    d="
                        M 5 18
                        Q 45 6 102 12
                        L 305 7
                        L 340 16
                        L 325 24
                        L 356 30
                        L 330 39
                        L 342 48
                        Q 200 52 76 56
                        L 11 49
                        L 25 39
                        L 1 31
                        Z
                    "
                />
            </svg>

            <span className="ink-section-title__text">
                {children}
            </span>
        </h3>
    );
}