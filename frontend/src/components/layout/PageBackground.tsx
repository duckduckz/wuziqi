import type { ReactNode } from 'react';
import { BackgroundDecorations } from './BackgroundDecorations';

type PageBackgroundVariant = 
    | 'auth'
    | 'lobby'
    | 'game'
    | 'profile'
    |'leaderboard';

interface PageBackgroundProps {
    variant: PageBackgroundVariant;
    children: ReactNode;
    showDecorations?: boolean;
}

export function PageBackground({
    variant,
    children,
    showDecorations = false,
}: PageBackgroundProps) {
    return (
        <div className={`arena-backdrop arena-backdrop--${variant}`}>
            {showDecorations && (<BackgroundDecorations />)}
            {children}

        </div>
    );
}
