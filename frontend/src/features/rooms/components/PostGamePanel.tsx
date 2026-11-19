import { Link } from 'react-router';

import { Trophy, RotateCcw } from 'lucide-react';
import { Panel, Spinner } from '@/components/ui';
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
            <Panel title="Previous Match">
                <div className="flex items-center justify-center gap-3 py-8">
                    <Spinner size="md" />

                    <span className="text-sm text-slate-300">
                        Loading previous match...
                    </span>
                </div>
            </Panel>
        );
    }

    if (gameQuery.isError || !game) {
        return (
            <Panel title="Previous Match">
                <p className="text-sm text-slate-300">
                    The previous match is not available to view.
                    You can still chat and join the next match.
                </p>
            </Panel>
        );
    }

    if (game.status !== GameStatus.Finished) {
        return null;
    }

    let resultLabel = 'Match Finished';

    if (game.result === GameResult.BlackWin) {
        resultLabel = 'Black Wins';
    } else if (game.result === GameResult.WhiteWin) {
        resultLabel = 'White Wins';
    } else if (game.result === GameResult.Draw) {
        resultLabel = 'Draw';
    } else if (game.result === GameResult.Forfeit) {
        resultLabel = 'Finished by Forfeit';
    }

    return (
        <Panel title="Previous Match" tone="glow">
            <div className="space-y-5">
                <div className="text-center">
                    <Trophy
                        size={30}
                        className="mx-auto text-amber-300"
                    />

                    <h2 className="mt-2 text-xl font-bold text-white">
                        {resultLabel}
                    </h2>

                    <p className="mt-1 text-sm text-slate-300">
                        {game.lastMoveNumber} moves played
                    </p>
                </div>

                {boardState.isConsistent ? (
                    <GomokuBoard
                        stones={boardState.stones}
                        lastMoveId={boardState.lastMoveId}
                        winningLine={boardState.winningLine}
                        interactive={false}
                    />
                ) : (
                    <p className="text-center text-sm text-rose-300">
                        The previous board could not be verified.
                    </p>
                )}

                <div className="flex flex-wrap items-center justify-center gap-3">
                    <Link
                        to={`/games/${gameId}`}
                        className="
                            rounded-xl border border-cyan-400/50
                            px-4 py-2 text-sm font-semibold
                            text-cyan-200 hover:bg-cyan-400/10
                        "
                    >
                        View Full Match
                    </Link>

                    <span className="inline-flex items-center gap-2 text-xs text-emerald-300">
                        <RotateCcw size={14} />
                        Room ready for another match
                    </span>
                </div>
            </div>
        </Panel>
    );
}
