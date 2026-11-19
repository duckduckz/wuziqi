import { formatDistanceToNow } from 'date-fns';

import { PresenceStatus, type PresenceStatus as PresenceStatusType } from '@/types/api';

interface OnlineStatusProps {
    status: PresenceStatusType;
    lastSeenAt?: string | null;
}

export function OnlineStatus({
    status,
    lastSeenAt,
}: OnlineStatusProps) {
    let label: string;

    switch (status) {
        case PresenceStatus.Online:
            label = 'Online';
            break;

        case PresenceStatus.InLobby:
            label = 'In Lobby';
            break;

        case PresenceStatus.InRoom:
            label = 'In Room';
            break;

        case PresenceStatus.Playing:
            label = 'In Game';
            break;

        default:
            label = 'Offline';
    }

    const isOnline =
        status !== PresenceStatus.Offline;

    if (
        !isOnline &&
        lastSeenAt &&
        Number.isFinite(new Date(lastSeenAt).getTime())
    ) {
        label = `Last seen ${formatDistanceToNow(
            new Date(lastSeenAt),
            { addSuffix: true }
        )}`;
    }

    return (
        <span
            role="status"
            className="
                inline-flex items-center gap-2
                text-xs text-slate-300
            "
        >
            <span
                aria-hidden="true"
                className={`
                    h-2.5 w-2.5 shrink-0 rounded-full
                    ${
                        isOnline
                            ? status === PresenceStatus.Playing
                                ? 'bg-amber-400'
                                : 'bg-emerald-400'
                            : 'bg-slate-500'
                    }
                `}
            />

            <span>{label}</span>
        </span>
    );
}