import type { ReactNode } from 'react';
import { NavLink } from 'react-router';
import { Bot, UsersRound } from 'lucide-react';

type PlayMode = 'ai' | 'online';

interface PlayShellProps {
    mode: PlayMode;
    children: ReactNode;
}

const modes = [
    { to: '/play', label: 'Play vs AI', Icon: Bot, end: true },
    { to: '/play/find-opponent', label: 'Find Opponent', Icon: UsersRound, end: false },
] as const;

export function PlayShell({ mode, children }: PlayShellProps) {
    return (
        <div className="ink-ui ink-play" data-ink-theme="light" data-play-mode={mode}>
            {/* Decorative ONLY: the lobby scene remains the actual page background. */}
            <img
                className="ink-play__mountain"
                src="/assets/ink/decorations/mountain-silhouette.webp"
                alt=""
                aria-hidden="true"
            />

            <header className="ink-play__header">
                <div className="ink-play__heading">
                    <h1 className="ink-play__title">
                        {mode === 'ai' ? 'Play vs AI' : 'Find Opponent'}
                    </h1>
                    <span className="ink-play__seal" aria-hidden="true">智</span>
                </div>

                <div className="ink-play__title-stroke" aria-hidden="true" />

                {/* Original constellation-orbit motif from the ink Play design. */}
                <svg
                    className="ink-play__orbit"
                    viewBox="0 0 320 110"
                    fill="none"
                    aria-hidden="true"
                >
                    <path d="M32 97 C30 40 73 8 132 17" stroke="#6F8B7D" strokeWidth="5" opacity="0.28" />
                    <path d="M94 68 L142 40 L179 64 L225 24 L278 49" stroke="#7A8D7D" opacity="0.52" />
                    <path d="M142 40 L186 18 L225 24 M179 64 L244 85 L278 49" stroke="#A59572" opacity="0.4" />
                    {[
                        [94, 68], [142, 40], [179, 64], [225, 24],
                        [278, 49], [186, 18], [244, 85],
                    ].map(([cx, cy], index) => (
                        <circle
                            key={index}
                            cx={cx}
                            cy={cy}
                            r="3.5"
                            fill={index % 2 === 0 ? '#6F9280' : '#B69D73'}
                        />
                    ))}
                </svg>
            </header>

            <nav className="ink-play__tabs" aria-label="Play modes">
                {modes.map(({ to, label, Icon, end }) => (
                    <NavLink
                        key={to}
                        to={to}
                        end={end}
                        className={({ isActive }) =>
                            `ink-play__tab${isActive ? ' ink-play__tab--active' : ''}`
                        }
                    >
                        <Icon size={24} strokeWidth={1.8} aria-hidden="true" />
                        <span>{label}</span>
                    </NavLink>
                ))}
            </nav>

            <div className="ink-play__content">{children}</div>
        </div>
    );
}
