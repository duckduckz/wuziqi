import { useRef,useState,type KeyboardEvent } from 'react';
import type { BoardStone, GomokuBoardProps } from '../../types/board';

import {
    BOARD_SIZE,
    BOARD_VIEWBOX_WIDTH,
    BOARD_VIEWBOX_HEIGHT,
    boardPositionKey,
    toBoardLabel,
    toSvgPosition,
    type BoardPosition,
} from '../../utils/boardCoordinates';

import { BoardGrid } from './BoardGrid';
import { BoardCoordinates } from './BoardCoordinates';
import { BoardIntersection } from './BoardIntersection';
import { Stone } from './Stone';
import { LastMoveMarker } from './LastMoveMarker';
import { WinningLine } from './WinningLine';

const positions: BoardPosition[] = Array.from(
    { length: BOARD_SIZE * BOARD_SIZE },
    (_, index) => ({
        row: Math.floor(index / BOARD_SIZE),
        column: index % BOARD_SIZE,
    })
);

export function GomokuBoard({
    stones,
    lastMoveId,
    winningLine,
    interactive = false,
    isSubmitting = false,
    onPlaceStone,
    className = '',
    previewColor = 'black',
}: GomokuBoardProps) {
    const [hovered, setHovered] = useState<BoardPosition | null>(null);

    const [focusedIndex, setFocusedIndex] = useState(7 * BOARD_SIZE + 7);

    const cellRefs = useRef<Array<SVGCircleElement | null>>([]);

    const occupied = new Set(
        stones.map((stone) =>
            boardPositionKey(stone.row, stone.column)
        )
    );

    const lastMove =stones.find((stone) => stone.id === lastMoveId) ?? null;

    const canInteract = interactive && !isSubmitting && Boolean(onPlaceStone);

    const hoveredIsEmpty = hovered !== null && !occupied.has(
            boardPositionKey(hovered.row, hovered.column)
    );

    function handleSelect(position: BoardPosition) {
        if (!canInteract) {
            return;
        }

        const key = boardPositionKey(position.row,position.column);

        if (occupied.has(key)) {
            return;
        }

        setHovered(null);
        onPlaceStone?.(position);
    }

    function handleKeyboard(event: KeyboardEvent<SVGCircleElement>,position: BoardPosition) {
        if (!canInteract) {
            return;
        }

        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            handleSelect(position);
            return;
        }

        let nextRow = position.row;
        let nextColumn = position.column;

        switch (event.key) {
            case 'ArrowUp':
                nextRow = Math.max(0, position.row - 1);
                break;

            case 'ArrowDown':
                nextRow = Math.min(
                    BOARD_SIZE - 1,
                    position.row + 1
                );
                break;

            case 'ArrowLeft':
                nextColumn = Math.max(0, position.column - 1);
                break;

            case 'ArrowRight':
                nextColumn = Math.min(
                    BOARD_SIZE - 1,
                    position.column + 1
                );
                break;

            default:
                return;
        }

        event.preventDefault();

        const nextIndex = nextRow * BOARD_SIZE + nextColumn;

        setFocusedIndex(nextIndex);
        cellRefs.current[nextIndex]?.focus();
    }

    return (
        <div
            className={`
                mx-auto w-full max-w-[650px]
                rounded-2xl border-2 border-amber-200/70
                bg-[#e7ad6a] p-2
                shadow-[0_0_32px_rgba(255,173,89,0.18)]
                sm:p-4
                ${className}
            `}
            style={{
                backgroundImage:
                    'url("/assets/textures/wood-texture.webp")',
                backgroundSize: 'cover',
            }}
        >
            <svg
                viewBox={`0 0 ${BOARD_VIEWBOX_WIDTH} ${BOARD_VIEWBOX_HEIGHT}`}
                role={interactive ? 'group' : 'img'}
                aria-label={
                    interactive
                        ? 'Interactive Gomoku board, 15 by 15. Use arrow keys to move and Enter or Space to place a stone.'
                        : 'Read-only Gomoku board, 15 by 15.'
                }
                className="block h-auto w-full select-none"
            >
                <BoardGrid />
                <BoardCoordinates />

                {winningLine && (
                    <WinningLine line={winningLine} />
                )}

                {stones.map((stone: BoardStone) => (
                    <Stone
                        key={stone.id}
                        stone={stone}
                    />
                ))}

                {lastMove && (
                    <LastMoveMarker stone={lastMove} />
                )}

                {canInteract && hoveredIsEmpty && hovered && (
                    <circle
                        cx={toSvgPosition(
                            hovered.row,
                            hovered.column
                        ).x}
                        cy={toSvgPosition(
                            hovered.row,
                            hovered.column
                        ).y}
                        r={15}
                        fill={
                            previewColor === 'black'
                                ? 'rgba(15,23,42,0.38)'
                                : 'rgba(255,255,255,0.65)'
                        }
                        stroke="rgba(0,220,245,0.7)"
                        strokeWidth={1.5}
                        pointerEvents="none"
                    />
                )}

                {positions.map((position, index) => {
                    const key = boardPositionKey(
                        position.row,
                        position.column
                    );

                    return (
                        <BoardIntersection
                            key={key}
                            position={position}
                            occupied={occupied.has(key)}
                            interactive={canInteract}
                            focused={focusedIndex === index}
                            cellRef={(element) => {
                                cellRefs.current[index] = element;
                            }}
                            onSelect={handleSelect}
                            onFocus={() => {
                                setFocusedIndex(index);
                            }}
                            onHover={setHovered}
                            onKeyDown={handleKeyboard}
                        />
                    );
                })}
            </svg>

            <p
                aria-live="polite"
                className="mt-1 text-center text-xs font-medium text-amber-950/80"
            >
                {isSubmitting
                    ? 'Submitting move...'
                    : interactive
                        ? hovered
                            ? `Selected: ${toBoardLabel(hovered.row, hovered.column)}`
                            : 'Select a grid intersection'
                        : 'Board viewing mode'}
            </p>
        </div>
    );
}