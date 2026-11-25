import type { BoardStone } from '../../types/board';

import { toSvgPosition } from '../../utils/boardCoordinates';

interface StoneProps {
    stone: BoardStone;
    blackGradientId: string;
    whiteGradientId: string;
}

export function Stone({
    stone,
    blackGradientId,
    whiteGradientId,
}: StoneProps) {
    const { x, y } = toSvgPosition(
        stone.row,
        stone.column
    );

    const isBlack =
        stone.color === 'black';

    return (
        <g
            aria-hidden="true"
            data-board-stone={`${stone.row}:${stone.column}`}
            data-stone-color={stone.color}
        >
            {/* Subtle shadow on wooden surface */}
            <ellipse
                cx={x + 1.5}
                cy={y + 3}
                rx={15.5}
                ry={14.5}
                fill="rgba(39, 28, 18, 0.30)"
            />

            {/* Main stone */}
            <circle
                cx={x}
                cy={y}
                r={15}
                fill={
                    isBlack
                        ? `url(#${blackGradientId})`
                        : `url(#${whiteGradientId})`
                }
                stroke={
                    isBlack
                        ? '#151513'
                        : '#AFAEAA'
                }
                strokeWidth={1.1}
            />

            {/* Small natural reflection */}
            <ellipse
                cx={x - 4.1}
                cy={y - 5.6}
                rx={5.8}
                ry={3.7}
                fill={
                    isBlack
                        ? 'rgba(255, 255, 255, 0.15)'
                        : 'rgba(255, 255, 255, 0.70)'
                }
                transform={
                    `rotate(-20 ${x - 4.1} ${y - 5.6})`
                }
            />
        </g>
    );
}
