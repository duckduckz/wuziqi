import type { ReactNode } from 'react';

import { InkLink } from './InkLink';

interface InkPageHeadingProps {
    title: string;
    description?: string;
    backTo?: string;
    backLabel?: string;
    action?: ReactNode;
}

export function InkPageHeading({
    title,
    description,
    backTo,
    backLabel = 'Back',
    action,
}: InkPageHeadingProps) {
    return (
        <header
            className="
                ink-page-heading
                flex flex-wrap items-end
                justify-between gap-4
            "
        >
            <div>
                {backTo && (
                    <InkLink
                        to={backTo}
                        className="mb-3 inline-block text-sm"
                    >
                        {backLabel}
                    </InkLink>
                )}

                <h1 className="ink-page-heading__title">
                    {title}
                </h1>

                {description && (
                    <p
                        className="
                            mt-2 text-sm
                            text-ink-muted
                        "
                    >
                        {description}
                    </p>
                )}
            </div>

            {action && (
                <div>
                    {action}
                </div>
            )}
        </header>
    );
}