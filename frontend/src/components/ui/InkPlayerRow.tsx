import type { ReactNode } from 'react';

import { Avatar } from './Avatar';

interface InkPlayerRowProps {
    name: string;
    avatarSrc?: string | null;
    online?: boolean;
    detail?: ReactNode;
    trailing?: ReactNode;
}

export function InkPlayerRow({
    name,
    avatarSrc,
    online,
    detail,
    trailing,
}: InkPlayerRowProps) {
    return (
        <div className="ink-player-row py-2">
            <div className="flex min-w-0 items-center gap-3">
                <Avatar
                    name={name}
                    src={avatarSrc}
                    online={online}
                    size="sm"
                />

                <div className="min-w-0">
                    <p
                        className="
                            truncate text-sm font-medium
                            text-ink-panel-text
                        "
                    >
                        {name}
                    </p>

                    {detail && (
                        <div
                            className="
                                text-xs text-ink-panel-muted
                            "
                        >
                            {detail}
                        </div>
                    )}
                </div>
            </div>

            {trailing && (
                <div className="shrink-0">
                    {trailing}
                </div>
            )}
        </div>
    );
}