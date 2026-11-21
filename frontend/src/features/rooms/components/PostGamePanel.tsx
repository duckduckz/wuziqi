import { Link } from 'react-router';

import { Trophy, RotateCcw } from 'lucide-react';

import { Spinner } from '@/components/ui';

import { GameResult, GameStatus, type Guid } from '@/types/api';

import { useGame } from '@/features/game/hooks/useGame';
import { useGameBoardState } from '@/features/game/hooks/useGameBoardState';

import { GomokuBoard } from '@/features/game/components/board/GomokuBoard';

interface PostGamePanelProps {
    gameId: Guid;
}

export function PostGamePanel({
    gameId,
}: PostGamePanelProps) {
    const gameQuery = useGame(gameId);
    const game = gameQuery.data;

    const boardState = useGameBoardState(game);

    if (gameQuery.isPending) {
        return (
            <section className="ink-room__post-game">
                <h2 className="ink-room__section-heading">
                    Previous Match
                </h2>

                <div className="ink-room__loading-small">
                    <Spinner size="md" />

                    <span>
                        Loading previous match...
                    </span>
                </div>
            </section>
        );
    }

    if (gameQuery.isError || !game) {
        return (
            <section className="ink-room__post-game">
                <h2 className="ink-room__section-heading">
                    Previous Match
                </h2>

                <p className="ink-room__muted">
                    The previous match is not available
                    to view. You can still chat and
                    join the next match.
                </p>
            </section>
        );
    }

    if (
        game.status !== GameStatus.Finished
    ) {
        return null;
    }

    let resultLabel = 'Match Finished';

    if (game.result === GameResult.BlackWin) {
        resultLabel = 'Black Wins';
    } else if (
        game.result === GameResult.WhiteWin
    ) {
        resultLabel = 'White Wins';
    } else if (
        game.result === GameResult.Draw
    ) {
        resultLabel = 'Draw';
    } else if (
        game.result === GameResult.Forfeit
    ) {
        resultLabel = 'Finished by Forfeit';
    }

    return (
        <section className="ink-room__post-game">
            <div className="ink-room__post-game-heading">
                <Trophy
                    size={22}
                    aria-hidden="true"
                />

                <div>
                    <h2 className="ink-room__post-game-title">
                        {resultLabel}
                    </h2>

                    <p className="ink-room__muted">
                        {game.lastMoveNumber}
                        {' '}moves played
                    </p>
                </div>
            </div>

            {boardState.isConsistent ? (
                <div className="ink-room__board-preview">
                    <GomokuBoard
                        stones={boardState.stones}
                        lastMoveId={
                            boardState.lastMoveId
                        }
                        winningLine={
                            boardState.winningLine
                        }
                        interactive={false}
                        className="ink-room__board-surface"
                    />
                </div>
            ) : (
                <p className="ink-room__error">
                    The previous board could not
                    be verified.
                </p>
            )}

            <div className="ink-room__post-game-actions">
                <Link
                    to={`/games/${gameId}`}
                    className="ink-room__text-link"
                >
                    View Full Match
                </Link>

                <span className="ink-room__muted">
                    <RotateCcw
                        size={14}
                        aria-hidden="true"
                    />

                    Room ready for another match
                </span>
            </div>
        </section>
    );
}
