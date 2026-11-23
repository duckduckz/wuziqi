import type { ReactNode } from 'react';
import { NavLink } from 'react-router';
import { Bot, UsersRound } from 'lucide-react';

type PlayMode = 'ai' | 'online';

interface PlayShellProps {
    mode: PlayMode;
    children: ReactNode;
}

const tabs = [
    {
        to: '/play',
        label: 'Play vs AI',
        icon: Bot,
        end: true,
    },
    {
        to: '/play/find-opponent',
        label: 'Find Opponent',
        icon: UsersRound,
        end: false,
    },
] as const;

export function PlayShell({
    mode,
    children,
}: PlayShellProps) {
    const isAi = mode === 'ai';

    return (
        <section
            className="
                ink-ui ink-play relative isolate
                min-h-[760px] overflow-hidden
                rounded-2xl border border-[#decbb7]
                bg-[#faf5ec]/95 px-5 py-8
                text-[#24302e]
                shadow-[0_18px_60px_rgba(65,50,39,0.10)]
                sm:px-9 lg:px-12
            "
            data-ink-theme="light"
        >
            {/* Soft parchment background */}
            <div
                aria-hidden="true"
                className="
                    pointer-events-none absolute inset-0 -z-10
                    bg-[radial-gradient(ellipse_at_65%_8%,rgba(152,174,164,0.18),transparent_44%),radial-gradient(ellipse_at_5%_85%,rgba(199,167,136,0.15),transparent_48%)]
                "
            />

            {/* Mountain silhouette */}
            <img
                src="/assets/ink/decorations/mountain-silhouette.webp"
                alt=""
                aria-hidden="true"
                className="
                    pointer-events-none absolute
                    inset-x-0 bottom-0 -z-10
                    h-64 w-full object-cover
                    object-bottom opacity-35
                "
            />

            {/* Bamboo decoration */}
            <img
                src="/assets/ink/decorations/bamboo.webp"
                alt=""
                aria-hidden="true"
                className="
                    pointer-events-none absolute
                    -left-12 top-36 -z-10
                    hidden h-64 w-52 object-contain
                    opacity-20 lg:block
                "
            />

            {/* Pavilion decoration */}
            <img
                src="/assets/ink/decorations/pavilion-blossom.webp"
                alt=""
                aria-hidden="true"
                className="
                    pointer-events-none absolute
                    -right-10 bottom-5 -z-10
                    hidden h-64 w-64 object-contain
                    opacity-20 lg:block
                "
            />

            <header className="relative mb-7">
                <div
                    className="
                        flex flex-wrap items-center gap-4
                    "
                >
                    <h1
                        className="
                            font-serif text-4xl font-bold
                            tracking-tight text-[#1d2928]
                            sm:text-5xl
                        "
                    >
                        {isAi
                            ? 'Play vs AI'
                            : 'Find Opponent'}
                    </h1>

                    <span
                        className="
                            rounded-sm bg-[#a82d24]
                            px-2 py-1 text-sm
                            font-bold text-white
                        "
                        aria-hidden="true"
                    >
                        智
                    </span>
                </div>

                <div
                    className="
                        mt-3 h-[3px] w-44
                        bg-gradient-to-r
                        from-[#a62c22]
                        via-[#bf4935]
                        to-transparent
                    "
                />

                <p
                    className="
                        mt-4 max-w-2xl
                        text-sm text-[#655d55]
                    "
                >
                    {isAi
                        ? ''
                        : ''}
                </p>
            </header>

            <nav
                aria-label="Play modes"
                className="
                    relative mb-8 flex flex-wrap
                    gap-2 border-b border-[#d7c4ae]
                    pb-1
                "
            >
                {tabs.map((tab) => {
                    const Icon = tab.icon;

                    return (
                        <NavLink
                            key={tab.to}
                            to={tab.to}
                            end={tab.end}
                            className={({ isActive }) => `
                                inline-flex min-h-12
                                items-center justify-center
                                gap-3 rounded-t-xl
                                border px-5 py-3
                                text-sm font-bold
                                transition-colors
                                sm:min-w-56
                                ${
                                    isActive
                                        ? 'border-[#962820] bg-[#a82e23] text-white shadow-md'
                                        : 'border-[#d8c5b2] bg-[#fffaf3] text-[#26312e] hover:bg-[#f2e7d8]'
                                }
                            `}
                        >
                            <Icon size={20} />
                            {tab.label}
                        </NavLink>
                    );
                })}
            </nav>

            <div className="relative">
                {children}
            </div>
        </section>
    );
}
