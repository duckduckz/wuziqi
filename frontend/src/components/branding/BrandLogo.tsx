import { cn } from '@/lib/utils/cn';

interface BrandLogoProps {
    variant?: 'compact' | 'full';
    appearance?: 'legacy' | 'ink';
    className?: string;
}

export function BrandLogo({
    variant = 'compact',
    appearance = 'legacy',
    className,
}: BrandLogoProps) {
    if (appearance === 'ink') {
        return (
            <span
                className={cn(
                    'ink-brand-logo',
                    className
                )}
            >
                <img
                    src="/assets/ink/branding/cloudboard-logo.webp"
                    alt="CloudBoard Arena"
                    decoding="async"
                    className="ink-brand-logo__image"
                />
            </span>
        );
    }

    if (variant === 'full') {
        return (
            <h1
                className={cn(
                    'w-full max-w-[460px]',
                    className
                )}
            >
                <img
                    src="/assets/branding/logo.svg"
                    alt=""
                    className="
                        block h-auto w-full
                        object-contain
                    "
                />

                <span className="sr-only">
                    CloudBoard Arena
                </span>
            </h1>
        );
    }

    return (
        <h1
            className={cn(
                'flex items-center',
                className
            )}
        >
            <img
                src="/assets/branding/logo.png"
                alt=""
                className="
                    h-auto w-44 object-contain
                    sm:w-56
                "
            />

            <span className="sr-only">
                CloudBoard Arena
            </span>
        </h1>
    );
}
