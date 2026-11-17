import { cn } from '@/lib/utils/cn';

interface BrandLogoProps {
    variant?: 'compact' | 'full';
    className?: string;
}

export function BrandLogo({variant = 'compact', className}: BrandLogoProps) {
    if (variant === 'full') {
        return (
            <img 
                src="/assets/branding/logo.svg"
                alt="CloudBoard Arena"
                className={cn(
                    'h-auto w-full max-w-[460px] object-contain',
                    className
                )}
            />
        );
    }

    return (
        <h1 className={cn('flex items-center', className)}>
            <img 
            src="/assets/branding/logo.png"
            alt="CloudBoard Arena"
            className='h-auto w-44 object-contain sm:w-56'
            />

            {/* <span>CloudBoard Arena</span> */}
        </h1>
    );
}
