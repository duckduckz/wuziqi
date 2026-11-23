import type { ReactNode } from 'react';
import { BackgroundDecorations } from './BackgroundDecorations';
import { getInkTheme } from './inkScene';

import type { InkScene } from './inkScene';

type PageBackgroundVariant =
    | 'auth'
    | 'lobby'
    | 'waiting'
    | 'game'
    | 'profile'
    | 'leaderboard';

interface PageBackgroundProps {
    variant: PageBackgroundVariant;
    children: ReactNode;
    showDecorations?: boolean;
    appearance?: 'legacy' | 'ink';
}

export function PageBackground({
    variant,
    children,
    showDecorations = false,
    appearance = 'legacy',
}: PageBackgroundProps) {
    if (appearance === 'ink') {

        const scene: InkScene =
            variant === 'auth' || variant === 'waiting'
                ? 'waiting'
                : variant === 'game'
                    ? 'game'
                    : 'lobby';


        return (
            <div
                className={`
                    arena-backdrop
                    ink-page
                    ink-page--${scene}
                `}
                data-ink-scene={scene}
                data-ink-theme={getInkTheme(scene)}
            >
                {children}
            </div>
        );
    }

    return (
        <div
            className={`
                arena-backdrop
                arena-backdrop--${variant}
            `}
        >
            {showDecorations && (
                <BackgroundDecorations />
            )}

            {children}
        </div>
    );
}