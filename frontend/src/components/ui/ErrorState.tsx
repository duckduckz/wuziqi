import { AlertTriangle } from 'lucide-react';

import { Button } from './Button';

interface ErrorStateProps {
    title?: string;
    message: string;
    onRetry?: () => void;
}

export function ErrorState({
    title = 'Something went wrong',
    message,
    onRetry,
}: ErrorStateProps) {
    return (
        <div
            role="alert"
            className="ink-feedback ink-feedback--error"
        >
            <div
                className="ink-feedback__icon"
                aria-hidden="true"
            >
                <AlertTriangle size={29} />
            </div>

            <h3 className="ink-feedback__title">
                {title}
            </h3>

            <p className="ink-feedback__description">
                {message}
            </p>

            {onRetry && (
                <Button
                    variant="outline"
                    onClick={onRetry}
                >
                    Try again
                </Button>
            )}
        </div>
    );
}
