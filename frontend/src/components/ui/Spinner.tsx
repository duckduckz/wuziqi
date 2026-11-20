import { LoaderCircle } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

interface SpinnerProps {
    size?: 'sm' | 'md' | 'lg';
    label?: string;
    className?: string;
}

const sizes = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-9 w-9',
};

export function Spinner({
    size = 'md',
    label = 'Loading',
    className,
}: SpinnerProps) {
    return (
        <span
            role="status"
            className={cn(
                'inline-flex items-center justify-center',
                className
            )}
        >
            <LoaderCircle
                aria-hidden="true"
                className={cn(
                    'ink-spinner',
                    'animate-spin text-arena-cyan',
                    sizes[size]
                )}
            />

            <span className="sr-only">
                {label}
            </span>
        </span>
    );
}