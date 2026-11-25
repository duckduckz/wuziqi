import { Crown, UserRoundPlus } from 'lucide-react';

import { Link } from 'react-router';

import { Avatar } from '@/components/ui';

import type { RoomMember } from '@/types/api';

interface RoomPlayerSlotProps {
    player?: RoomMember;
    color: 'black' | 'white';
}

export function RoomPlayerSlot({
    player,
    color,
}: RoomPlayerSlotProps) {
    const isBlack = color === 'black';

    return (
        <div
            className="ink-room__player-slot"
            data-stone-color={color}
            data-occupied={Boolean(player)}
        >
            {/* Decorative ink-wash background */}
            <svg
                className="ink-room__slot-art"
                viewBox="0 0 600 150"
                preserveAspectRatio="none"
                aria-hidden="true"
                focusable="false"
            >
                {/* Main irregular brushstroke */}
                <path
                    className="ink-room__slot-wash"
                    d="
                        M 35 31
                        C 98 18, 143 24, 201 19
                        C 270 14, 338 25, 401 19
                        C 470 14, 528 20, 566 29
                        L 582 39
                        L 572 49
                        L 590 59
                        L 577 73
                        L 589 89
                        L 573 100
                        L 582 111
                        C 526 124, 468 120, 408 127
                        C 338 131, 276 122, 216 128
                        C 143 134, 87 125, 37 117
                        L 23 105
                        L 31 92
                        L 12 81
                        L 25 65
                        L 15 52
                        Z
                    "
                />

                {/* A second, lighter ink wash */}
                <path
                    className="ink-room__slot-soft-wash"
                    d="
                        M 51 42
                        Q 137 30, 221 39
                        T 402 36
                        Q 501 30, 560 45
                        L 566 98
                        Q 479 111, 404 108
                        T 217 112
                        Q 125 116, 49 103
                        Z
                    "
                />

                {/* Uneven dry-brush traces */}
                <path
                    className="ink-room__slot-brush-line"
                    d="
                        M 57 20
                        Q 122 10, 183 18

                        M 427 23
                        Q 504 12, 553 24

                        M 36 125
                        Q 106 135, 177 128

                        M 423 126
                        Q 502 133, 552 118
                    "
                />

                {/* Small faded brush details */}
                <path
                    className="ink-room__slot-faint-line"
                    d="
                        M 18 45 L 49 32
                        M 8 74 L 37 68
                        M 22 113 L 60 124
                        M 554 19 L 588 30
                        M 574 111 L 596 117
                    "
                />
            </svg>

            {/* Player / waiting information */}
            {player ? (
                <>
                    <Avatar
                        name={
                            player.displayName ||
                            player.userName
                        }
                        size="lg"
                        className="ink-room__player-avatar"
                    />

                    <div className="ink-room__player-content">

                        {player.userName.startsWith('Guest-') ? (
                            <span className="ink-room__player-name">
                                {player.displayName || player.userName}
                            </span>
                        ) : (
                            <Link
                                to={`/players/${player.userId}`}
                                className="ink-room__player-name"
                            >
                                {player.displayName || player.userName}
                            </Link>
                        )}


                        {player.isHost && (
                            <span className="ink-room__host-label">
                                <Crown
                                    size={14}
                                    aria-hidden="true"
                                />

                                Host
                            </span>
                        )}
                    </div>
                </>
            ) : (
                <>
                    <div
                        className="ink-room__empty-avatar"
                        aria-hidden="true"
                    >
                        <UserRoundPlus size={26} />
                    </div>

                    <div className="ink-room__player-content">
                        <p className="ink-room__waiting-player">
                            Waiting for opponent...
                        </p>
                    </div>
                </>
            )}

            {/* Black / white stone */}
            <div className="ink-room__stone-info">
                <span
                    className={
                        isBlack
                            ? 'ink-room__stone ink-room__stone--black'
                            : 'ink-room__stone ink-room__stone--white'
                    }
                    aria-hidden="true"
                />

                <span>
                    {isBlack ? 'Black' : 'White'}
                </span>
            </div>
        </div>
    );
}
