import type { BoardWinningLine } from '../../types/board';
import { toSvgPosition } from '../../utils/boardCoordinates';

interface WinningLineProps {
    line: BoardWinningLine;
}

export function WinningLine({
    line,
}: WinningLineProps) {
    const start = toSvgPosition(
        line.start.row,
        line.start.column
    );

    const end = toSvgPosition(
        line.end.row,
        line.end.column
    );

    return (
        <g aria-hidden="true">
            <line
                x1={start.x}
                y1={start.y}
                x2={end.x}
                y2={end.y}
                stroke="rgba(255,210,80,0.25)"
                strokeWidth={28}
                strokeLinecap="round"
            />

            <line
                x1={start.x}
                y1={start.y}
                x2={end.x}
                y2={end.y}
                stroke="#ffe08a"
                strokeWidth={5}
                strokeLinecap="round"
            />
        </g>
    );
}