import type { ReactNode } from 'react';

import { Button, type ButtonProps } from './Button';

interface IconButtonProps
    extends Omit<
        ButtonProps,
        'children' | 'leftIcon' | 'rightIcon'
    > {
    icon: ReactNode;
    label: string;
}

export function IconButton({
    icon,
    label,
    size = 'sm',
    variant = 'ghost',
    className = '',
    ...props
}: IconButtonProps) {
    return (
        <Button
            {...props}
            type="button"
            size={size}
            variant={variant}
            aria-label={label}
            className={`aspect-square !px-0 ${className}`}
        >
            <span aria-hidden="true">{icon}</span>
        </Button>  
    );
}
