import type { HTMLAttributes, ReactNode } from 'react';

import { cn } from '@/lib/utils/cn';

export interface PanelProps
    extends HTMLAttributes<HTMLElement> {
    title?: string;
    action?: ReactNode;
    tone?: 'default' | 'strong' | 'glow';
    children: ReactNode;
}

export function Panel({
    title,
    action,
    tone = 'default',
    children,
    className,
    ...props
}: PanelProps) {
    return (
        <section
            className={cn(
                'arena-glass-panel ink-panel p-4 sm:p-5',
                tone === 'strong' &&
                    'arena-glass-panel--strong ink-panel--strong',
                tone === 'glow' &&
                    'arena-glass-panel--glow ink-panel--accent',
                className
            )}
            {...props}
        >
            {(title || action) && (
                <div className="mb-4 flex items-center justify-between gap-3">
                    {title && (
                        <h2
                            className="
                                ink-panel__title
                                text-lg font-bold text-white
                            "
                        >
                            {title}
                        </h2>
                    )}

                    {action}
                </div>
            )}

            {children}
        </section>
    );
}
