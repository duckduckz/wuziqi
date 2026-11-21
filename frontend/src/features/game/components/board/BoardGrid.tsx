import {
    BOARD_SIZE,
    BOARD_START_X,
    BOARD_START_Y,
    BOARD_END_X,
    BOARD_END_Y,
    toSvgPosition,
} from '../../utils/boardCoordinates';

const lines = Array.from(
    { length: BOARD_SIZE },
    (_, index) => index
);

const starPoints = [3, 7, 11];

export function BoardGrid() {
    return (
        <g
            aria-hidden="true"
            className="gomoku-board__grid"
        >
            {lines.map((index) => {
                const position = toSvgPosition(
                    index,
                    index
                );

                return (
                    <g key={index}>
                        <line
                            data-board-grid-line="horizontal"
                            x1={BOARD_START_X}
                            y1={position.y}
                            x2={BOARD_END_X}
                            y2={position.y}
                            stroke="#63472C"
                            strokeWidth={1.15}
                        />

                        <line
                            data-board-grid-line="vertical"
                            x1={position.x}
                            y1={BOARD_START_Y}
                            x2={position.x}
                            y2={BOARD_END_Y}
                            stroke="#63472C"
                            strokeWidth={1.15}
                        />
                    </g>
                );
            })}

            {starPoints.flatMap((row) =>
                starPoints.map((column) => {
                    const position = toSvgPosition(
                        row,
                        column
                    );

                    return (
                        <circle
                            key={`${row}-${column}`}
                            data-board-star-point={`${row}:${column}`}
                            cx={position.x}
                            cy={position.y}
                            r={4}
                            fill="#49311D"
                        />
                    );
                })
            )}
        </g>
    );
}
