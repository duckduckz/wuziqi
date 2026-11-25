import { Search } from 'lucide-react';

interface RoomSearchProps {
    value: string;
    onChange: (value: string) => void;
}

export function RoomSearch({
    value,
    onChange,
}: RoomSearchProps) {
    return (
        <div className="relative w-full min-w-0 sm:max-w-72">
            <Search
                size={17}
                aria-hidden="true"
                className="
                    pointer-events-none absolute
                    left-3 top-1/2 -translate-y-1/2
                    text-ink-panel-muted
                "
            />

            <input
                type="search"
                aria-label="Search loaded rooms"
                title="Searches rooms on the current page"
                value={value}
                onChange={(event) => {
                    onChange(event.target.value);
                }}
                placeholder="Search rooms..."
                className="
                    ink-lobby__search
                    w-full pl-10 pr-3 text-sm
                "
            />
        </div>
    );
}
