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
        <g aria-hidden="true">
            <circle
                cx={x}
                cy={y}
                r={17.5}
                fill="none"
                stroke="#00dcf5"
                strokeWidth={2.3}
            />

            <circle
                cx={x}
                cy={y}
                r={3.2}
                fill={
                    stone.color === 'black'
                        ? '#ffffff'
                        : '#15233d'
                }
            />
        </g>
    );
}