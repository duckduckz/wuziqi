import type { ReactNode } from 'react';

interface AuthCardProps {
    title: string;
    subtitle: string;
    children: ReactNode;
}

export function AuthCard({
    title,
    subtitle,
    children,
}: AuthCardProps) {
    return (
        <section
            className="ink-auth__card"
            aria-labelledby="auth-card-title"
        >
            <span
                className="
                    ink-auth__corner
                    ink-auth__corner--tl
                "
                aria-hidden="true"
            />
            <span
                className="
                    ink-auth__corner
                    ink-auth__corner--tr
                "
                aria-hidden="true"
            />
            <span
                className="
                    ink-auth__corner
                    ink-auth__corner--bl
                "
                aria-hidden="true"
            />
            <span
                className="
                    ink-auth__corner
                    ink-auth__corner--br
                "
                aria-hidden="true"
            />


            <img
                src="/assets/ink/decorations/bamboo.webp"
                alt=""
                aria-hidden="true"
                className="ink-auth__bamboo"
                draggable={false}
            />

            <div className="ink-auth__card-content">
                <header className="ink-auth__card-header">
                    <div className="ink-auth__heading">
                        <h1
                            id="auth-card-title"
                            className="ink-auth__title"
                        >
                            {title}
                        </h1>

                        <span
                            className="ink-auth__seal"
                            aria-hidden="true"
                        >
                            智
                        </span>
                    </div>

              
                    <div
                        className="ink-auth__title-brush"
                        aria-hidden="true"
                    />

                    <p className="ink-auth__subtitle">
                        {subtitle}
                    </p>
                </header>

                {children}
            </div>
        </section>
    );
}
