import { Eye, Users, LogOut } from 'lucide-react';
import { Link } from 'react-router';

import { SpectatorBadge } from './SpectatorBadge';
import { InkSectionTitle } from '@/components/ui';

interface SpectatorPanelProps {
    count: number;
    isSpectator: boolean;
    isLive: boolean;
    canWatchLive: boolean;
}

export function SpectatorPanel({
    count,
    isSpectator,
    isLive,
    canWatchLive,
}: SpectatorPanelProps) {
    return (
        <section
            className="ink-game__section ink-game__spectators"
            aria-label="Spectators"
        >
            <InkSectionTitle>
                Spectators
            </InkSectionTitle>

            <div className="ink-game__spectator-content">
                <SpectatorBadge
                    count={count}
                    isSpectator={isSpectator}
                    isLive={isLive}
                />

                {isLive ? (
                    <div className="ink-game__spectator-row">
                        <Eye
                            size={19}
                            aria-hidden="true"
                        />

                        <div>
                            <p className="ink-game__spectator-count">
                                {count} spectator
                                {count === 1 ? '' : 's'}
                                {' '}watching
                            </p>

                        </div>
                    </div>
                ) : (
                    <p className="ink-game__muted">
                        This match has finished.
                        The final board and move history
                        are available to review.
                    </p>
                )}

                {isSpectator && isLive && (
                    <div className="ink-game__spectator-note">
                        <p className="ink-game__spectator-count">
                            <Users
                                size={15}
                                aria-hidden="true"
                            />

                            Spectator Mode
                        </p>

                        <p className="ink-game__muted">
                            {canWatchLive
                                ? 'You can watch live moves and read the move history. You cannot place stones, resign, or offer draws.'
                                : 'Checking live spectator access...'}
                        </p>
                    </div>
                )}

                {isSpectator && (
                    <Link
                        to="/lobby"
                        className="ink-game__text-link"
                    >
                        <LogOut
                            size={15}
                            aria-hidden="true"
                        />

                        Stop Watching
                    </Link>
                )}

            </div>
        </section>
    );
}