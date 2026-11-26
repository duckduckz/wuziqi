import type { ReactNode } from 'react';

import { InkSectionTitle } from '@/components/ui';

interface SettingsSectionProps {
    id: string;
    title: string;
    children: ReactNode;
    action?: ReactNode;
}

export function SettingsSection({
    id,
    title,
    children,
    action,
}: SettingsSectionProps) {
    return (
        <section
            id={id}
            aria-label={title}
            className="ink-settings__section"
        >
            <header className="ink-settings__section-heading">
                <InkSectionTitle>
                    {title}
                </InkSectionTitle>

                <span
                    className="ink-settings__heading-line"
                    aria-hidden="true"
                />

                {action}
            </header>

            <div className="ink-settings__section-content">
                {children}
            </div>
        </section>
    );
}