import { Badge } from './Badge';

type DisplayRoomStatus =
    | 'waiting'
    | 'playing'
    | 'finished'
    | 'closed';

interface InkRoomStatusProps {
    status: DisplayRoomStatus;
    players?: string;
    visibility?: string;
}

const labels: Record<DisplayRoomStatus, string> = {
    waiting: 'Waiting',
    playing: 'Playing',
    finished: 'Finished',
    closed: 'Closed',
};

export function InkRoomStatus({
    status,
    players,
    visibility,
}: InkRoomStatusProps) {
    const tone =
        status === 'waiting'
            ? 'success'
            : status === 'playing'
                ? 'danger'
                : 'neutral';

    return (
        <div className="flex flex-wrap items-center gap-3 text-sm">
            <Badge tone={tone}>
                {labels[status]}
            </Badge>

            {players && (
                <span className="text-ink-panel-muted">
                    {players}
                </span>
            )}

            {visibility && (
                <span className="text-ink-panel-muted">
                    {visibility}
                </span>
            )}
        </div>
    );
}