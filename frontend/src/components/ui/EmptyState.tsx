import { Inbox } from 'lucide-react';
import type { ReactNode } from 'react';

interface EmptyStateProps {
    title: string;
    description?: string;
    action?: ReactNode;
}

export function EmptyState({
    title,
    description,
    action,
}: EmptyStateProps) {
    return (
        <div
            className="
                ink-empty-state
                flex flex-col items-center
                justify-center px-5 py-10 text-center
            "
        >
            <div
                className="
                    mb-4 rounded-full
                    border border-cyan-400/20
                    bg-cyan-400/10 p-4
                "
            >
                <Inbox
                    size={30}
                    className="text-arena-cyan"
                    aria-hidden="true"
                />
            </div>

            <h3 className="font-semibold text-white">
                {title}
            </h3>

            {description && (
                <p className="mt-2 max-w-sm text-sm text-slate-400">
                    {description}
                </p>
            )}

            {action && (
                <div className="mt-5">
                    {action}
                </div>
            )}
        </div>
    );
}