import { useEffect, useRef } from 'react';
import type { GameMove, Guid } from '@/types/api';
import { Panel } from '@/components/ui';
import { toBoardLabel } from '../utils/boardCoordinates';

interface MoveHistoryProps {
    moves: GameMove[];
    blackPlayerId: Guid;
}

export function MoveHistory({
    moves,
    blackPlayerId,
}: MoveHistoryProps) {
    const scrollRef = useRef<HTMLOListElement>(null);

    const lastMoveId =
        moves[moves.length - 1]?.id ?? null;

    useEffect(() => {
        const element = scrollRef.current;

        if (element) {
            element.scrollTop = element.scrollHeight;
        }
    }, [lastMoveId]);

    return (
        <Panel title="Move History">
            <ol
                ref={scrollRef}
                className="max-h-56 space-y-1 overflow-y-auto"
            >
                {moves.length === 0 && (
                    <li className="py-5 text-center text-sm text-slate-400">
                        No moves yet.
                    </li>
                )}

                {moves.map((move) => {
                    const isBlack =
                        move.playerUserId === blackPlayerId;

                    return (
                        <li
                            key={move.id}
                            className="
                                flex items-center justify-between
                                gap-3 border-b border-white/10
                                px-2 py-1.5 text-sm
                            "
                        >
                            <span className="w-8 text-slate-400">
                                {move.moveNumber}.
                            </span>

                            <span className="flex-1 font-medium text-white">
                                {toBoardLabel(move.row, move.column)}
                            </span>

                            <span
                                aria-label={isBlack ? 'Black' : 'White'}
                                className={`
                                    h-4 w-4 rounded-full border
                                    ${
                                        isBlack
                                            ? 'border-slate-500 bg-black'
                                            : 'border-slate-300 bg-white'
                                    }
                                `}
                            />
                        </li>
                    );
                })}
            </ol>
        </Panel>
    );
}