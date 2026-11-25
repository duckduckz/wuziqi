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
        <g
            aria-hidden="true"
            data-board-winning-line="true"
            pointerEvents="none"
        >

            <line
                x1={start.x}
                y1={start.y}
                x2={end.x}
                y2={end.y}
                stroke="rgba(246, 208, 145, 0.52)"
                strokeWidth={20}
                strokeLinecap="round"
            />

            {/* main seal red winning line */}
            <line
                x1={start.x}
                y1={start.y}
                x2={end.x}
                y2={end.y}
                stroke="#A34038"
                strokeWidth={4}
                strokeLinecap="round"
            />

            {/* endpoint markers */}
            {[start, end].map((point, index) => (
                <circle
                    key={index}
                    cx={point.x}
                    cy={point.y}
                    r={5}
                    fill="#F6E5C8"
                    stroke="#A34038"
                    strokeWidth={2}
                />
            ))}
        </g>
    );
}