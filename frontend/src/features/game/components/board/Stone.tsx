import type { BoardStone } from '../../types/board';
import { toSvgPosition } from '../../utils/boardCoordinates';

interface StoneProps {
    stone: BoardStone;
}

export function Stone({
    stone,
}: StoneProps) {
    const { x, y } = toSvgPosition(
        stone.row,
        stone.column
    );

    const isBlack = stone.color === 'black';

    return (
        <g aria-hidden="true">
            <circle
                cx={x + 1.5}
                cy={y + 2.5}
                r={15.5}
                fill="rgba(0,0,0,0.3)"
            />

            <circle
                cx={x}
                cy={y}
                r={15}
                fill={isBlack ? '#131923' : '#f3f6fb'}
                stroke={isBlack ? '#080b12' : '#9ca8bb'}
                strokeWidth={1.2}
            />

            <ellipse
                cx={x - 4}
                cy={y - 5}
                rx={6}
                ry={4}
                fill={
                    isBlack
                        ? 'rgba(190,210,240,0.32)'
                        : 'rgba(255,255,255,0.95)'
                }
            />
        </g>
    );
}