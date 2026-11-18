import { Search } from 'lucide-react';

interface RoomSearchProps {
    value: string;
    onChange: (value: string) => void;
}

export function RoomSearch({value,onChange}: RoomSearchProps) {
    return (
        <div className="relative min-w-0 flex-1 sm:max-w-64">
            <Search
                size={17}
                aria-hidden="true"
                className="
                    pointer-events-none absolute
                    left-3 top-1/2 -translate-y-1/2
                    text-slate-400
                "
            />

            <input
                type="search"
                aria-label="Search loaded rooms"
                value={value}
                onChange={(event) =>
                    onChange(event.target.value)
                }
                placeholder="Search rooms..."
                className="
                    min-h-10 w-full rounded-xl
                    border border-cyan-400/25
                    bg-slate-900/70
                    pl-10 pr-3 text-sm text-white
                    placeholder:text-slate-400
                    outline-none focus:border-cyan-300
                "
            />
        </div>
    );
}