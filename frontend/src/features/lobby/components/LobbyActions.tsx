
import type { ReactNode } from 'react';

import {
    Bot,
    ChevronRight,
    PlusCircle,
} from 'lucide-react';

import { Link } from 'react-router';

interface LobbyActionsProps {
    hasActiveRoom: boolean;
    onCreateRoom: () => void;
    currentRoomCard?: ReactNode;
}

export function LobbyActions({
    hasActiveRoom,
    onCreateRoom,
    currentRoomCard,
}: LobbyActionsProps) {
    return (
        <div
            className={`
                grid grid-cols-1 gap-3
                sm:grid-cols-2 xl:gap-4
                ${currentRoomCard ? 'xl:grid-cols-3' : ''}
            `}
        >
            {/* Create Room */}
            <button
                type="button"
                disabled={hasActiveRoom}
                onClick={onCreateRoom}
                className="
                    group flex min-h-[112px]
                    min-w-0 items-center gap-4
                    rounded-2xl border
                    border-cyan-300/50
                    bg-gradient-to-br
                    from-[#075ca9]
                    via-[#07519a]
                    to-[#173b91]
                    p-4 text-left text-white
                    shadow-lg shadow-blue-950/30
                    transition-all duration-200
                    hover:-translate-y-0.5
                    hover:border-cyan-200
                    hover:shadow-cyan-950/40
                    focus-visible:outline-2
                    focus-visible:outline-offset-2
                    focus-visible:outline-cyan-300
                    disabled:cursor-not-allowed
                    disabled:opacity-50
                    disabled:hover:translate-y-0
                "
            >
                <span
                    className="
                        flex h-14 w-14 shrink-0
                        items-center justify-center
                        rounded-full border-2
                        border-cyan-200/65
                        bg-cyan-300/15
                        text-cyan-100
                    "
                >
                    <PlusCircle
                        size={32}
                        strokeWidth={1.8}
                        aria-hidden="true"
                    />
                </span>

                <span className="min-w-0 flex-1">
                    <span
                        className="
                            block text-base font-bold
                            sm:text-lg
                        "
                    >
                        Create Room
                    </span>

                    <span
                        className="
                            mt-1 block text-xs
                            leading-5 text-blue-100
                        "
                    >
                        Start a multiplayer match
                    </span>
                </span>

                <ChevronRight
                    size={22}
                    aria-hidden="true"
                    className="
                        shrink-0 text-cyan-100/90
                        transition-transform
                        group-hover:translate-x-1
                    "
                />
            </button>

            {/* Play vs AI */}
            <Link
                to="/play"
                className="
                    group flex min-h-[112px]
                    min-w-0 items-center gap-4
                    rounded-2xl border
                    border-purple-300/55
                    bg-gradient-to-br
                    from-[#7536b9]
                    via-[#5328a0]
                    to-[#271b67]
                    p-4 text-white
                    shadow-lg shadow-purple-950/30
                    transition-all duration-200
                    hover:-translate-y-0.5
                    hover:border-purple-200
                    focus-visible:outline-2
                    focus-visible:outline-offset-2
                    focus-visible:outline-cyan-300
                "
            >
                <span
                    className="
                        flex h-14 w-14 shrink-0
                        items-center justify-center
                        rounded-xl border
                        border-purple-200/40
                        bg-purple-300/20
                    "
                >
                    <Bot
                        size={34}
                        aria-hidden="true"
                        className="text-purple-100"
                    />
                </span>

                <span className="min-w-0 flex-1">
                    <span
                        className="
                            block text-base font-bold
                            sm:text-lg
                        "
                    >
                        Play vs AI
                    </span>

                    <span
                        className="
                            mt-1 block text-xs
                            leading-5 text-purple-100
                        "
                    >
                        Practice against the computer
                    </span>
                </span>

                <ChevronRight
                    size={22}
                    aria-hidden="true"
                    className="
                        shrink-0 text-purple-100/90
                        transition-transform
                        group-hover:translate-x-1
                    "
                />
            </Link>

            {/* Display only when the player has a current room */}
            {currentRoomCard && (
                <div
                    className="
                        min-w-0
                        sm:col-span-2
                        xl:col-span-1
                    "
                >
                    {currentRoomCard}
                </div>
            )}
        </div>
    );
}
