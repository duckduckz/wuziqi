import { useId, useRef,useState,type KeyboardEvent } from 'react';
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
    {
        length: BOARD_SIZE * BOARD_SIZE,
    },
    (_, index) => ({
        row: Math.floor(index / BOARD_SIZE),
        column: index % BOARD_SIZE,
    })
);

export function GomokuBoard({
    stones,
    mode,
    lastMoveId,
    winningLine,
    interactive = false,
    isSubmitting = false,
    onPlaceStone,
    className = '',
    previewColor = 'black',
}: GomokuBoardProps) {
    const [hovered, setHovered] =
        useState<BoardPosition | null>(null);

    const [focusedIndex, setFocusedIndex] =
        useState(
            7 * BOARD_SIZE + 7
        );

    const cellRefs =
        useRef<Array<SVGCircleElement | null>>([]);

    /*
     * Generate a unique gradient ID per board.
     * Multiple board instances can coexist safely.
     */
    const instanceId = useId().replace(/:/g, '');

    const blackGradientId =
        `gomoku-black-${instanceId}`;

    const whiteGradientId =
        `gomoku-white-${instanceId}`;

    /*
     * Preserve old usages without an explicit mode.
     */
    const resolvedMode =
        mode ?? (
            interactive
                ? 'interactive'
                : 'preview'
        );

    /*
     * Mode is visual state.
     * Business permission remains authoritative.
     */
    const canInteract =
        resolvedMode === 'interactive' &&
        interactive &&
        !isSubmitting &&
        Boolean(onPlaceStone);

    const occupied = new Set(
        stones.map((stone) =>
            boardPositionKey(
                stone.row,
                stone.column
            )
        )
    );

    const lastMove =
        stones.find(
            (stone) =>
                stone.id === lastMoveId
        ) ?? null;

    const hoveredIsEmpty =
        hovered !== null &&
        !occupied.has(
            boardPositionKey(
                hovered?.row ?? -1,
                hovered?.column ?? -1
            )
        );

    const showPreview =
        canInteract &&
        hoveredIsEmpty &&
        hovered !== null;

    /*
     * Only send zero-based coordinates
     * after local occupation checks.
     */
    function handleSelect(
        position: BoardPosition
    ): void {
        if (!canInteract) {
            return;
        }

        const key = boardPositionKey(
            position.row,
            position.column
        );

        if (occupied.has(key)) {
            return;
        }

        setHovered(null);

        onPlaceStone?.(position);
    }

    /*
     * Preserve keyboard navigation:
     *
     * Arrow keys -> move focus
     * Enter/Space -> place stone
     */
    function handleKeyboard(
        event: KeyboardEvent<SVGCircleElement>,
        position: BoardPosition
    ): void {
        if (!canInteract) {
            return;
        }

        if (
            event.key === 'Enter' ||
            event.key === ' '
        ) {
            event.preventDefault();

            handleSelect(position);

            return;
        }

        let nextRow = position.row;
        let nextColumn = position.column;

        switch (event.key) {
            case 'ArrowUp':
                nextRow = Math.max(
                    0,
                    position.row - 1
                );
                break;

            case 'ArrowDown':
                nextRow = Math.min(
                    BOARD_SIZE - 1,
                    position.row + 1
                );
                break;

            case 'ArrowLeft':
                nextColumn = Math.max(
                    0,
                    position.column - 1
                );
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

        const nextIndex =
            nextRow * BOARD_SIZE +
            nextColumn;

        setFocusedIndex(nextIndex);

        cellRefs.current[
            nextIndex
        ]?.focus();
    }

    const boardLabel = showPreview
        ? toBoardLabel(
            hovered.row,
            hovered.column
        )
        : null;

    return (
        <div
            className={[
                'gomoku-board',
                className,
            ].filter(Boolean).join(' ')}
            data-mode={resolvedMode}
            data-interactive={
                canInteract
                    ? 'true'
                    : 'false'
            }
        >
            <div className="gomoku-board__frame">
                <svg
                    viewBox={
                        `0 0 ${BOARD_VIEWBOX_WIDTH} ${BOARD_VIEWBOX_HEIGHT}`
                    }
                    preserveAspectRatio="xMidYMid meet"
                    role={
                        canInteract
                            ? 'group'
                            : 'img'
                    }
                    aria-label={
                        canInteract
                            ? 'Interactive Gomoku board, 15 by 15. Use arrow keys to move and Enter or Space to place a stone.'
                            : 'Read-only Gomoku board, 15 by 15.'
                    }
                    className="gomoku-board__svg"
                >
                    {/* Per-board stone gradients */}
                    <defs>
                        <radialGradient
                            id={blackGradientId}
                            cx="30%"
                            cy="24%"
                            fx="30%"
                            fy="24%"
                            r="78%"
                        >
                            <stop
                                offset="0%"
                                stopColor="#78756D"
                            />

                            <stop
                                offset="35%"
                                stopColor="#343432"
                            />

                            <stop
                                offset="78%"
                                stopColor="#151615"
                            />

                            <stop
                                offset="100%"
                                stopColor="#070807"
                            />
                        </radialGradient>

                        <radialGradient
                            id={whiteGradientId}
                            cx="29%"
                            cy="23%"
                            fx="29%"
                            fy="23%"
                            r="80%"
                        >
                            <stop
                                offset="0%"
                                stopColor="#FFFFFF"
                            />

                            <stop
                                offset="50%"
                                stopColor="#F1EFE9"
                            />

                            <stop
                                offset="85%"
                                stopColor="#D8D5CD"
                            />

                            <stop
                                offset="100%"
                                stopColor="#AEA99F"
                            />
                        </radialGradient>
                    </defs>

                    {/* Board geometry */}
                    <BoardGrid />
                    <BoardCoordinates />

                    {/* Confirmed stones */}
                    {stones.map(
                        (stone: BoardStone) => (
                            <Stone
                                key={stone.id}
                                stone={stone}
                                blackGradientId={
                                    blackGradientId
                                }
                                whiteGradientId={
                                    whiteGradientId
                                }
                            />
                        )
                    )}

                    {/* Winning highlight over stones */}
                    {winningLine && (
                        <WinningLine
                            line={winningLine}
                        />
                    )}

                    {/* Last move stays visible */}
                    {lastMove && (
                        <LastMoveMarker
                            stone={lastMove}
                        />
                    )}

                    {/* Visual move preview */}
                    {showPreview && (
                        <circle
                            data-board-hover-preview="true"
                            cx={
                                toSvgPosition(
                                    hovered.row,
                                    hovered.column
                                ).x
                            }
                            cy={
                                toSvgPosition(
                                    hovered.row,
                                    hovered.column
                                ).y
                            }
                            r={14.7}
                            fill={
                                previewColor === 'black'
                                    ? `url(#${blackGradientId})`
                                    : `url(#${whiteGradientId})`
                            }
                            opacity={0.58}
                            stroke="#A34038"
                            strokeWidth={1.4}
                            strokeDasharray="4 3"
                            pointerEvents="none"
                        />
                    )}

                    {/* Exact SVG hit targets */}
                    {positions.map(
                        (position, index) => {
                            const key =
                                boardPositionKey(
                                    position.row,
                                    position.column
                                );

                            return (
                                <BoardIntersection
                                    key={key}
                                    position={position}
                                    occupied={
                                        occupied.has(key)
                                    }
                                    interactive={
                                        canInteract
                                    }
                                    focused={
                                        focusedIndex ===
                                        index
                                    }
                                    cellRef={(element) => {
                                        cellRefs.current[
                                            index
                                        ] = element;
                                    }}
                                    onSelect={
                                        handleSelect
                                    }
                                    onFocus={() => {
                                        setFocusedIndex(
                                            index
                                        );

                                        if (
                                            !occupied.has(key)
                                        ) {
                                            setHovered(
                                                position
                                            );
                                        }
                                    }}
                                    onHover={setHovered}
                                    onKeyDown={
                                        handleKeyboard
                                    }
                                />
                            );
                        }
                    )}
                </svg>
            </div>

            {/* Accessible status, outside the square board */}
            <p
                aria-live="polite"
                className="gomoku-board__status"
            >
                {isSubmitting
                    ? 'Submitting move...'
                    : canInteract
                        ? boardLabel
                            ? `Selected: ${boardLabel}`
                            : 'Select a grid intersection'
                        : resolvedMode === 'finished'
                            ? 'Finished match'
                            : resolvedMode === 'spectator'
                                ? 'Spectator viewing mode'
                                : 'Board viewing mode'}
            </p>
        </div>
    );
}