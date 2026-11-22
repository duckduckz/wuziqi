import { useEffect, useRef } from 'react';
import type { GameMove, Guid } from '@/types/api';
import { toBoardLabel } from '../utils/boardCoordinates';
import { InkSectionTitle } from '@/components/ui';

interface MoveHistoryProps {
    moves: GameMove[];
    blackPlayerId: Guid;
}

export function MoveHistory({
    moves,
    blackPlayerId,
}: MoveHistoryProps) {
    const scrollRef =
        useRef<HTMLOListElement>(null);

    const lastMoveId =
        moves[moves.length - 1]?.id ??
        null;

    useEffect(() => {
        const element = scrollRef.current;

        if (element) {
            element.scrollTop =
                element.scrollHeight;
        }
    }, [lastMoveId]);

    return (
        <section
            className="
                ink-game__section
                ink-game__move-history
            "
            aria-label="Move History"
        >
            <InkSectionTitle>
                Move History
            </InkSectionTitle>

            <ol
                ref={scrollRef}
                className="ink-game__moves"
                aria-label="Match moves"
            >
                {moves.length === 0 && (
                    <li className="ink-game__empty-text">
                        No moves yet.
                    </li>
                )}

                {moves.map((move) => {
                    const isBlack =
                        move.playerUserId ===
                        blackPlayerId;

                    return (
                        <li
                            key={move.id}
                            className="ink-game__move-row"
                        >
                            <span className="ink-game__move-number">
                                {move.moveNumber}.
                            </span>

                            <span className="ink-game__move-coordinate">
                                {toBoardLabel(
                                    move.row,
                                    move.column
                                )}
                            </span>

                            <span
                                aria-label={
                                    isBlack
                                        ? 'Black'
                                        : 'White'
                                }
                                className="
                                    ink-game__stone
                                    ink-game__stone--small
                                "
                                data-color={
                                    isBlack
                                        ? 'black'
                                        : 'white'
                                }
                            />
                        </li>
                    );
                })}
            </ol>
        </section>
    );
}