import { BOARD_SIZE, BOARD_LETTERS, BOARD_END_Y, toSvgPosition } from '../../utils/boardCoordinates';

const positions = Array.from(
    { length: BOARD_SIZE },
    (_, index) => index
);

export function BoardCoordinates() {
    return (
        <g
            aria-hidden="true"
            className="gomoku-board__coordinates"
            fill="#59422B"
            fontSize="15"
            fontWeight="600"
            fontFamily="Georgia, serif"
            textAnchor="middle"
        >
            {positions.map((column) => {
                const position = toSvgPosition(
                    0,
                    column
                );

                return (
                    <text
                        key={`column-${column}`}
                        x={position.x}
                        y={BOARD_END_Y + 31}
                    >
                        {BOARD_LETTERS[column]}
                    </text>
                );
            })}

            {positions.map((row) => {
                const position = toSvgPosition(
                    row,
                    0
                );

                return (
                    <text
                        key={`row-${row}`}
                        x={19}
                        y={position.y + 5}
                    >
                        {BOARD_SIZE - row}
                    </text>
                );
            })}
        </g>
    );
}
