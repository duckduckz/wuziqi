import type { ReactNode } from 'react';

import { cn } from '@/lib/utils/cn';

type BadgeTone =
    | 'neutral'
    | 'info'
    | 'success'
    | 'warning'
    | 'danger'
    | 'purple';

interface BadgeProps {
    children: ReactNode;
    tone?: BadgeTone;
    className?: string;
}

const tones: Record<BadgeTone, string> = {
    neutral: 'border-white/15 bg-white/10 text-slate-200',

    info: 'border-cyan-400/40 bg-cyan-400/15 text-cyan-200',

    success: 'border-emerald-400/40 bg-emerald-400/15 text-emerald-300',

    warning: 'border-amber-400/40 bg-amber-400/15 text-amber-200',

    danger: 'border-red-400/40 bg-red-400/15 text-red-300',

    purple: 'border-purple-400/40 bg-purple-400/15 text-purple-200',
};

export function Badge({children,tone = 'neutral',className}: BadgeProps) {
    return (
        <span
            data-tone={tone}
            className={cn(
                'ink-badge',
                'inline-flex items-center gap-1',
                'rounded-full border px-2.5 py-1',
                'text-xs font-semibold',
                tones[tone],
                className
            )}
        >
            {children}
        </span>
    );
}