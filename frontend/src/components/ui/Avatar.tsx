import { useState } from "react";
import { cn } from '@/lib/utils/cn';

type AvatarSize = 'sm' | 'md' | 'lg';

interface AvatarProps {
    name: string;
    src?: string | null;
    size?: AvatarSize;
    online?: boolean;
    className?: string;
}

const sizes: Record<AvatarSize, string> = {
    sm: 'h-9 w-9 text-xs',
    md: 'h-12 w-12 text-sm',
    lg: 'h-20 w-20 text-xl',
};

function getInitials(name: string): string {
    return (
        name
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((part) => part.charAt(0).toUpperCase())
            .join('') || '?'
    );
}

export function Avatar({
    name,
    src,
    size = 'md',
    online,
    className,
}: AvatarProps) {
    const [failedSrc, setFailedSrc] = useState<string | null>(null);

    const resolvedSrc =
        src ?? '/assets/avatars/default-avatar-full.png';

    const showImage = Boolean(
        resolvedSrc && resolvedSrc !== failedSrc
    );

    return (
        <span
            role="img"
            aria-label={name}
            className={cn(
                'ink-avatar',
                'relative inline-flex shrink-0',
                'items-center justify-center',
                'rounded-full',
                'border border-cyan-300/50',
                'bg-gradient-to-br from-indigo-500 to-cyan-700',
                'font-bold text-white',
                sizes[size],
                className
            )}
        >
            <span
                className="
                    absolute inset-0
                    overflow-hidden rounded-full
                "
            >
                {showImage ? (
                    <img
                        src={resolvedSrc}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                        onError={() => setFailedSrc(resolvedSrc)}
                    />
                ) : (
                    <span
                        className="
                            flex h-full w-full
                            items-center justify-center
                        "
                    >
                        {getInitials(name)}
                    </span>
                )}
            </span>

            {online !== undefined && (
                <span
                    aria-label={online ? 'Online' : 'Offline'}
                    data-online={online ? 'true' : 'false'}
                    className={cn(
                        'ink-avatar__status',
                        'absolute -right-0.5 -bottom-0.5',
                        'h-3.5 w-3.5 rounded-full',
                        'border-2 border-slate-950',
                        online
                            ? 'bg-emerald-400'
                            : 'bg-slate-500'
                    )}
                />
            )}
        </span>
    );
}