import type { BoardStone } from '../../types/board';
import { toSvgPosition } from '../../utils/boardCoordinates';

interface LastMoveMarkerProps {
    stone: BoardStone;
}

export function LastMoveMarker({
    stone,
}: LastMoveMarkerProps) {
    const { x, y } = toSvgPosition(
        stone.row,
        stone.column
    );

    return (
        <g
            aria-hidden="true"
            data-board-last-move={`${stone.row}:${stone.column}`}
            pointerEvents="none"
        >
            <circle
                cx={x}
                cy={y}
                r={18}
                fill="none"
                stroke="#A34038"
                strokeWidth={2.2}
            />

            <circle
                cx={x}
                cy={y}
                r={3.1}
                fill={
                    stone.color === 'black'
                        ? '#F1DED1'
                        : '#A34038'
                }
            />
        </g>
    );
}