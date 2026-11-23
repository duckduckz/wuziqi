import type { ReactNode } from 'react';

import { PageBackground } from '@/components/layout/PageBackground';
import { BrandLogo } from '@/components/branding/BrandLogo';

interface AuthLayoutProps {
    children: ReactNode;
}

export function AuthLayout({
    children,
}: AuthLayoutProps) {
    return (
        <PageBackground
            variant="auth"
            appearance="ink"
        >
            <main
                className="ink-ui ink-auth"
                data-ink-theme="light"
            >
                <div className="ink-auth__layout">

                    {/* left branding */}
                    <aside
                        className="ink-auth__brand"
                        aria-label="CloudBoard Arena"
                    >
                        <BrandLogo
                            appearance="ink"
                            className="ink-auth__brand-logo"
                        />

                        <div
                            className="ink-auth__stone-divider"
                            aria-hidden="true"
                        >
                            <span className="ink-auth__stone ink-auth__stone--black" />
                            <span className="ink-auth__stone ink-auth__stone--white" />
                        </div>

                        <p className="ink-auth__tagline">
                            Play Gomoku Online
                            <span> · </span>
                            Challenge Friends
                            <span> · </span>
                            Climb the Rankings
                        </p>
                    </aside>

                    {/* right form panel */}
                    <div className="ink-auth__form-column">
                        {children}
                    </div>

                </div>
            </main>
        </PageBackground>
    );
}
