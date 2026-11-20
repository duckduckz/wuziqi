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
            className="
                ink-error-state
                flex flex-col items-center
                justify-center px-5 py-10 text-center
            "
        >
            <div
                className="
                    mb-4 rounded-full
                    border border-red-400/20
                    bg-red-400/10 p-4
                "
            >
                <AlertTriangle
                    size={30}
                    className="text-red-300"
                    aria-hidden="true"
                />
            </div>

            <h3 className="font-semibold text-white">
                {title}
            </h3>

            <p className="mt-2 max-w-sm text-sm text-slate-400">
                {message}
            </p>

            {onRetry && (
                <div className="mt-5">
                    <Button
                        variant="outline"
                        onClick={onRetry}
                    >
                        Try again
                    </Button>
                </div>
            )}
        </div>
    );
}