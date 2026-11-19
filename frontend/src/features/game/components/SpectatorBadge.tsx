import { Eye, Radio } from 'lucide-react';
import { Badge } from '@/components/ui';

interface SpectatorBadgeProps {
    count: number;
    isSpectator?: boolean;
    isLive?: boolean;
}

export function SpectatorBadge({
    count,
    isSpectator = false,
    isLive = true,
}: SpectatorBadgeProps) {
    return (
        <Badge
            tone={isLive ? 'info' : 'neutral'}
            className="gap-2"
        >
            {isLive ? (
                <Radio size={13} aria-hidden="true" />
            ) : (
                <Eye size={13} aria-hidden="true" />
            )}

            <span>
                {isLive
                    ? `${count} watching`
                    : 'Match complete'}
            </span>

            {isSpectator && (
                <span className="font-bold">
                    · Spectating
                </span>
            )}
        </Badge>
    );
}
