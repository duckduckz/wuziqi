import { RoomStatus, RoomVisibility } from '@/types/api';

interface RoomFiltersProps {
    status: RoomStatus | undefined;
    visibility: RoomVisibility | undefined;
    onStatusChange: (status: RoomStatus | undefined) => void;
    onVisibilityChange: (visibility: RoomVisibility | undefined) => void;
}

const selectClass = `
    min-h-10 rounded-xl
    border border-cyan-400/25
    bg-[#102448] px-3 text-sm
    text-white outline-none
    focus:border-cyan-300
`;

export function RoomFilters({
    status,
    visibility,
    onStatusChange,
    onVisibilityChange,
}: RoomFiltersProps) {
    return (
        <div className="flex flex-wrap gap-2">
            <select
                aria-label="Filter room status"
                className={selectClass}
                value={status ?? ''}
                onChange={(event) => {
                    const value = event.target.value;

                    onStatusChange(
                        value === ''
                            ? undefined
                            : Number(value) as RoomStatus
                    );
                }}
            >
                <option value="">All Statuses</option>
                <option value={RoomStatus.Waiting}>
                    Waiting
                </option>
                <option value={RoomStatus.Playing}>
                    Playing
                </option>
                <option value={RoomStatus.Finished}>
                    Waiting for next Match
                </option>
                <option value={RoomStatus.Closed}>
                    Closed
                </option>
            </select>

            <select
                aria-label="Filter room visibility"
                className={selectClass}
                value={visibility ?? ''}
                onChange={(event) => {
                    const value = event.target.value;

                    onVisibilityChange(
                        value === ''
                            ? undefined
                            : Number(value) as RoomVisibility
                    );
                }}
            >
                <option value="">All Visibility</option>
                <option value={RoomVisibility.Public}>
                    Public
                </option>
                <option value={RoomVisibility.Private}>
                    Private
                </option>
            </select>
        </div>
    );
}