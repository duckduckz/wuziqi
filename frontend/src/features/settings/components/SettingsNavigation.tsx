import { useState } from 'react';

import {
    UsersRound,
    ShieldCheck,
    Ban,
    Laptop,
    TriangleAlert,
} from 'lucide-react';

const sections = [
    {
        id: 'profile-privacy',
        label: 'Profile & Privacy',
        Icon: UsersRound,
    },
    {
        id: 'account-security',
        label: 'Account & Security',
        Icon: ShieldCheck,
    },
    {
        id: 'blocked-players',
        label: 'Blocked Players',
        Icon: Ban,
    },
    {
        id: 'sessions',
        label: 'Sessions',
        Icon: Laptop,
    },
    {
        id: 'danger-zone',
        label: 'Danger Zone',
        Icon: TriangleAlert,
    },
] as const;

type SectionId = typeof sections[number]['id'];

export function SettingsNavigation() {
    const [active, setActive] =
        useState<SectionId>('profile-privacy');

    return (
        <aside className="ink-settings__sidebar">
            <nav
                aria-label="Settings sections"
                className="ink-settings__navigation"
            >
                {sections.map(({ id, label, Icon }) => (
                    <a
                        key={id}
                        href={`#${id}`}
                        className="ink-settings__nav-link"
                        data-active={active === id}
                        aria-current={
                            active === id
                                ? 'location'
                                : undefined
                        }
                        onClick={() => setActive(id)}
                    >
                        <Icon
                            size={19}
                            strokeWidth={1.7}
                            aria-hidden="true"
                        />

                        <span>{label}</span>
                    </a>
                ))}
            </nav>
        </aside>
    );
}