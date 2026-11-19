import {
    Bot,
    DoorOpen,
    PlusCircle,
} from 'lucide-react';
import { Link } from 'react-router';

interface LobbyActionsProps {
    hasActiveRoom: boolean;
    onCreateRoom: () => void;
}

export function LobbyActions({
    hasActiveRoom,
    onCreateRoom,
}: LobbyActionsProps) {
    return (
        <div className="grid gap-4 sm:grid-cols-3">
            <button
                type="button"
                disabled={hasActiveRoom}
                onClick={onCreateRoom}
                className="
                    flex min-h-32 flex-col
                    items-start justify-between gap-3
                    rounded-2xl border border-cyan-300/40
                    bg-gradient-to-br
                    from-[#0756a3] to-[#102652]
                    p-5 text-left text-white
                    shadow-lg shadow-blue-950/40
                    transition-transform hover:-translate-y-0.5
                    disabled:cursor-not-allowed
                    disabled:opacity-50
                "
            >
                <PlusCircle size={30} />

                <div>
                    <h2 className="text-lg font-bold">
                        Create Room
                    </h2>

                    <p className="mt-1 text-xs text-blue-100">
                        Host a multiplayer Gomoku match
                    </p>
                </div>
            </button>

            <div
                className="
                    flex min-h-32 flex-col
                    items-start justify-between gap-3
                    rounded-2xl border border-purple-400/40
                    bg-gradient-to-br
                    from-[#5c329d] to-[#1d214d]
                    p-5 text-white
                "
            >
                <Bot size={30} />

                <div>

                    <Link
                        to="/play"
                        className="
                            flex min-h-32 flex-col
                            items-start justify-between gap-3
                            rounded-2xl border border-purple-400/40
                            bg-gradient-to-br
                            from-[#5c329d] to-[#1d214d]
                            p-5 text-white
                            transition-transform
                            hover:-translate-y-0.5
                            hover:border-purple-300
                            focus-visible:outline-2
                            focus-visible:outline-offset-2
                            focus-visible:outline-cyan-300
                        "
                    >
                        <Bot size={30} />

                        <div>
                            <h2 className="text-lg font-bold">
                                Play vs AI
                            </h2>

                            <p className="mt-1 text-xs text-purple-200">
                                Challenge the AI at three difficulty levels
                            </p>
                        </div>
                    </Link>

                </div>
            </div>

            <a
                href="#lobby-rooms"
                className="
                    flex min-h-32 flex-col
                    items-start justify-between gap-3
                    rounded-2xl border border-cyan-400/25
                    bg-gradient-to-br
                    from-[#17416d] to-[#0a1d3f]
                    p-5 text-left text-white
                    transition-transform hover:-translate-y-0.5
                "
            >
                <DoorOpen size={30} />

                <div>
                    <h2 className="text-lg font-bold">
                        Browse Rooms
                    </h2>

                    <p className="mt-1 text-xs text-slate-300">
                        Join or spectate an available game
                    </p>
                </div>
            </a>
        </div>
    );
}
