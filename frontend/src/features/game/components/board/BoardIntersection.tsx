import type {
    KeyboardEvent,
    Ref,
} from 'react';

import type { BoardPosition } from '../../utils/boardCoordinates';

import {
    toBoardLabel,
    toSvgPosition,
} from '../../utils/boardCoordinates';

interface BoardIntersectionProps {
    position: BoardPosition;
    occupied: boolean;
    interactive: boolean;
    focused: boolean;
    cellRef: Ref<SVGCircleElement>;
    onSelect: (position: BoardPosition) => void;
    onFocus: () => void;
    onHover: (position: BoardPosition | null) => void;
    onKeyDown: (
        event: KeyboardEvent<SVGCircleElement>,
        position: BoardPosition
    ) => void;
}

export function BoardIntersection({
    position,
    occupied,
    interactive,
    focused,
    cellRef,
    onSelect,
    onFocus,
    onHover,
    onKeyDown,
}: BoardIntersectionProps) {
    const { x, y } = toSvgPosition(
        position.row,
        position.column
    );

    const label = toBoardLabel(
        position.row,
        position.column
    );

    return (
        <circle
            ref={cellRef}
            cx={x}
            cy={y}
            r={16}
            fill="transparent"
            role={interactive ? 'button' : undefined}
            tabIndex={interactive ? (focused ? 0 : -1) : undefined}
            aria-label={
                interactive
                    ? `${label}, ${occupied ? 'occupied' : 'empty'}`
                    : undefined
            }
            aria-disabled={interactive ? occupied : undefined}
            className={
                interactive
                    ? 'cursor-pointer outline-none'
                    : ''
            }
            onFocus={onFocus}
            onPointerEnter={() => {
                if (interactive && !occupied) {
                    onHover(position);
                }
            }}
            onPointerLeave={() => {
                onHover(null);
            }}
            onClick={() => {
                if (interactive && !occupied) {
                    onSelect(position);
                }
            }}
            onKeyDown={(event) => {
                if (interactive) {
                    onKeyDown(event, position);
                }
            }}
        />
    );
}