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
        <div className="ink-feedback ink-feedback--empty">
            <div
                className="ink-feedback__icon"
                aria-hidden="true"
            >
                <Inbox size={29} />
            </div>

            <h3 className="ink-feedback__title">
                {title}
            </h3>

            {description && (
                <p className="ink-feedback__description">
                    {description}
                </p>
            )}

            {action && (
                <div className="ink-feedback__action">
                    {action}
                </div>
            )}
        </div>
    );
}