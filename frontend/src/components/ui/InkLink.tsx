import { Link, type LinkProps } from 'react-router';

import { cn } from '@/lib/utils/cn';

export function InkLink({
    className,
    children,
    ...props
}: LinkProps) {
    return (
        <Link
            {...props}
            className={cn(
                'ink-link',
                className
            )}
        >
            {children}
        </Link>
    );
}