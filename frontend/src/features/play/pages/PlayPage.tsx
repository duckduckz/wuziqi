import { Bot, UsersRound } from 'lucide-react';
import { NavLink, useLocation } from 'react-router';
import { AiSetupPage } from '@/features/ai/pages/AiSetupPage';
import { FindOpponentPage } from './FindOpponentPage';

export function PlayPage() {
    const location = useLocation();
    const isOpponent = location.pathname === '/play/opponent';
    const title = isOpponent ? 'Find Opponent' : 'Play vs AI';

    return (
        <div
            className="ink-ui ink-play"
            data-ink-theme="light"
        >
            <header className="ink-play__header ink-page-header">
                <div className="ink-play__heading">
                    <h1 className="ink-page-title">
                        {title}
                    </h1>

                    <span
                        className="ink-play__seal"
                        aria-hidden="true"
                    >
                        智
                    </span>
                </div>

                <svg
                    className="ink-play__orbit"
                    viewBox="0 0 320 110"
                    fill="none"
                    aria-hidden="true"
                >
                    <path
                        d="M32 97 C30 40 73 8 132 17"
                        stroke="#6F8B7D"
                        strokeWidth="5"
                        opacity="0.28"
                    />

                    <path
                        d="M94 68 L142 40 L179 64 L225 24 L278 49"
                        stroke="#7A8D7D"
                        opacity="0.52"
                    />

                    <path
                        d="M142 40 L186 18 L225 24 M179 64 L244 85 L278 49"
                        stroke="#A59572"
                        opacity="0.40"
                    />

                    {[
                        [94, 68],
                        [142, 40],
                        [179, 64],
                        [225, 24],
                        [278, 49],
                        [186, 18],
                        [244, 85],
                    ].map(([cx, cy], index) => (
                        <circle
                            key={index}
                            cx={cx}
                            cy={cy}
                            r="3.5"
                            fill={
                                index % 2 === 0
                                    ? '#6F9280'
                                    : '#B69D73'
                            }
                        />
                    ))}
                </svg>
            </header>

            <nav
                className="ink-play__tabs"
                aria-label="Play modes"
            >
                <NavLink
                    to="/play"
                    end
                    className={({ isActive }) =>
                        [
                            'ink-play__tab',
                            isActive
                                ? 'ink-play__tab--active'
                                : '',
                        ].filter(Boolean).join(' ')
                    }
                >
                    <Bot
                        size={23}
                        aria-hidden="true"
                    />

                    Play vs AI
                </NavLink>

                <NavLink
                    to="/play/opponent"
                    className={({ isActive }) =>
                        [
                            'ink-play__tab',
                            isActive
                                ? 'ink-play__tab--active'
                                : '',
                        ].filter(Boolean).join(' ')
                    }
                >
                    <UsersRound
                        size={24}
                        aria-hidden="true"
                    />

                    Find Opponent
                </NavLink>
            </nav>

            {isOpponent ? (
                <FindOpponentPage />
            ) : (
                <AiSetupPage />
            )}
        </div>
    );
}