import { useEffect, useState } from 'react';

function getWindowActive(): boolean {
    return (
        typeof document !== 'undefined' &&
        document.visibilityState === 'visible' &&
        document.hasFocus()
    );
}

export function useWindowActive(): boolean {
    const [active, setActive] =
        useState(getWindowActive);

    useEffect(() => {
        function update(): void {
            setActive(getWindowActive());
        }

        window.addEventListener(
            'focus',
            update
        );

        window.addEventListener(
            'blur',
            update
        );

        document.addEventListener(
            'visibilitychange',
            update
        );

        return () => {
            window.removeEventListener(
                'focus',
                update
            );

            window.removeEventListener(
                'blur',
                update
            );

            document.removeEventListener(
                'visibilitychange',
                update
            );
        };
    }, []);

    return active;
}