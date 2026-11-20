import { Link } from 'react-router';

import { cn } from '@/lib/utils/cn';

type ActionBannerKind =
    | 'create-room'
    | 'play-ai';

interface InkActionBannerProps {
    kind: ActionBannerKind;
    title: string;
    description: string;
    to?: string;
    onClick?: () => void;
    disabled?: boolean;
    className?: string;
}

const bannerImages: Record<ActionBannerKind, string> = {
    'create-room':
        '/assets/ink/banners/create-room.webp',

    'play-ai':
        '/assets/ink/banners/play-vs-ai.webp',
};

export function InkActionBanner({
    kind,
    title,
    description,
    to,
    onClick,
    disabled = false,
    className,
}: InkActionBannerProps) {
    const classes = cn(
        'ink-action-banner',
        className
    );

    const content = (
        <>
            <img
                src={bannerImages[kind]}
                alt=""
                aria-hidden="true"
                className="ink-action-banner__art"
            />

            <span className="ink-action-banner__content">
                <span className="ink-action-banner__title">
                    {title}
                </span>

                <span className="ink-action-banner__description">
                    {description}
                </span>
            </span>
        </>
    );

    if (to && !disabled) {
        return (
            <Link
                to={to}
                onClick={onClick}
                data-kind={kind}
                className={classes}
            >
                {content}
            </Link>
        );
    }

    return (
        <button
            type="button"
            disabled={disabled || (!onClick && !to)}
            onClick={onClick}
            data-kind={kind}
            className={classes}
        >
            {content}
        </button>
    );
}