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
        >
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
                        <Link
                            to={`/players/${player.userId}`}
                            className="ink-room__player-name"
                        >
                            {player.displayName ||
                                player.userName}
                        </Link>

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