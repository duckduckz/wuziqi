import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Grid3X3, Trophy } from 'lucide-react';
import { Link, useParams } from 'react-router';

import { Button, ErrorState, Panel, Spinner } from '@/components/ui';
import { GameStatus, type RoomDetails } from '@/types/api';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { roomsApi } from '@/lib/api/roomsApi';
import { queryKeys } from '@/lib/api/queryKeys';
import { toApiError } from '@/lib/api/apiError';
import { GomokuBoard } from '../components/board/GomokuBoard';
import { GameInfoPanel } from '../components/GameInfoPanel';
import { GamePlayersPanel } from '../components/GamePlayersPanel';
import { GameActions } from '../components/GameActions';
import { GameChatPanel } from '../components/GameChatPanel';
import { MoveHistory } from '../components/MoveHistory';
import { useGame } from '../hooks/useGame';
import { useGameMoves } from '../hooks/useGameMoves';
import { usePlaceMove } from '../hooks/usePlaceMove';
import { useGameBoardState } from '../hooks/useGameBoardState';
import { useGameSubscription } from '../hooks/useGameSubscription';
import { SpectatorBadge } from '../components/SpectatorBadge';
import { SpectatorPanel } from '../components/SpectatorPanel';
import { GameResultModal } from '../components/GameResultModal';
import { useSpectatorMode } from '../hooks/useSpectatorMode';
import { useSpectatorCount } from '../hooks/useSpectatorCount';
import { useState } from 'react';

export function GamePage() {
    const { gameId } = useParams<'gameId'>();
    const [dismissedResultGameId, setDismissedResultGameId] = useState<string | null>(null);
    const { user } = useAuth();

    const gameQuery = useGame(gameId);
    const game = gameQuery.data;

    const roomQuery = useQuery({
        queryKey: queryKeys.rooms.detail(
            game?.roomId ?? 'missing'
        ),

        queryFn: ({ signal }) => {
            if (!game) {
                throw new Error('Game details are unavailable.');
            }

            return roomsApi.getRoom(
                game.roomId,
                signal
            );
        },

        enabled: Boolean(game?.roomId),

        staleTime: 10_000,

        refetchInterval: game?.status === GameStatus.Active
            ? 15_000
            : false,
    });

    const boardState = useGameBoardState(game);
    const moves = useGameMoves(game);

    const placeMove = usePlaceMove(gameId);

    const { hasEventGap } = useGameSubscription(gameId,game);


    const {
        isPlayer,
        isSpectator,
        canWatchLive,
    } = useSpectatorMode(
        game,
        roomQuery.data,
        user?.id
    );

    const spectatorCount = useSpectatorCount(
        gameId,
        roomQuery.data?.spectatorCount
    );


    const isActive = game?.status === GameStatus.Active;

    const isResultOpen = game?.status === GameStatus.Finished && dismissedResultGameId !== game.gameId;

    const isMyTurn = Boolean(
        game &&
        user &&
        isPlayer &&
        isActive &&
        game.currentTurnUserId === user.id
    );

    const canPlaceStone =
        isMyTurn &&
        boardState.isConsistent &&
        !hasEventGap &&
        !placeMove.isPending;

    const previewColor =
        game?.whitePlayerId === user?.id
            ? 'white'
            : 'black';


    const canReadChat = isPlayer || (isSpectator && canWatchLive && isActive);

    const canSendChat = Boolean(isActive && canReadChat);


    if (!gameId) {
        return (
            <ErrorState
                title="Invalid game"
                message="Game ID is missing."
            />
        );
    }

    if (gameQuery.isPending) {
        return (
            <div className="flex min-h-96 items-center justify-center">
                <Spinner
                    size="lg"
                    label="Loading game"
                />
            </div>
        );
    }

    if (gameQuery.isError || !game) {
        return (
            <div className="space-y-5">
                <ErrorState
                    title="Unable to load game"
                    message={
                        gameQuery.error
                            ? toApiError(gameQuery.error).message
                            : 'Game not found.'
                    }
                    onRetry={() => {
                        void gameQuery.refetch();
                    }}
                />

                <Link
                    to="/lobby"
                    className="text-sm text-cyan-300 hover:underline"
                >
                    Back to Lobby
                </Link>
            </div>
        );
    }

    const room: RoomDetails | undefined =
        roomQuery.data;

    return (
        <div className="space-y-5">

            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                    <Link
                        to="/lobby"
                        className="inline-flex items-center gap-2 text-sm text-cyan-200 hover:text-white"
                    >
                        <ArrowLeft size={16} />
                        Back to Lobby
                    </Link>

                    {game.status === GameStatus.Finished && (
                        <Link
                            to={`/rooms/${game.roomId}`}
                            className="
                                rounded-lg border border-cyan-400/40
                                px-3 py-2 text-sm font-semibold
                                text-cyan-200 hover:bg-cyan-400/10
                            "                            
                        >
                            Return to Room
                        </Link>
                    )}

                    {/* reopen result modal after dismissing it */}

                    {game.status === GameStatus.Finished && (
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                                setDismissedResultGameId(null);
                            }}                            
                        >
                            <Trophy size={16} />
                            View Result
                        </Button>
                    )}         

                </div>

                <div
                    className="
                        inline-flex items-center gap-2
                        rounded-xl border border-cyan-400/60
                        bg-[#0b2548]/85 px-5 py-2
                        text-sm font-bold text-white
                        shadow-[0_0_16px_rgba(0,220,245,0.2)]
                    "
                >
                    <Grid3X3 size={18} className="text-cyan-300" />
                    15×15 Gomoku Board
                </div>




                {isSpectator ? (
                    <SpectatorBadge
                        count={spectatorCount}
                        isSpectator
                        isLive={isActive}
                    />
                ) : (
                    <span className="text-sm font-semibold text-slate-300">
                        {!isActive
                            ? 'Match Complete'
                            : isMyTurn
                                ? 'Your Turn'
                                : 'Waiting for Opponent'}
                    </span>
                )}


                </div>

                {/* players, board, history, and chat */}
                <div className="grid items-start gap-5 xl:grid-cols-[290px_minmax(0,1fr)_320px]">
                    <aside className="min-w-0 space-y-4">
                        <GameInfoPanel
                            game={game}
                            room={room}
                        />


                    <GamePlayersPanel
                        game={game}
                        room={room}
                        viewerUserId={user?.id}
                    />

                    {isPlayer && isActive && (
                        <Panel title="Game Actions">
                            <GameActions
                                game={game}
                                viewerUserId={user?.id}
                            />
                        </Panel>
                    )}
                </aside>

                <section className="min-w-0 space-y-4">
                    {hasEventGap && (
                        <p
                            role="status"
                            className="
                                rounded-xl border border-amber-400/40
                                bg-amber-400/10 p-3 text-center
                                text-sm text-amber-200
                            "
                        >
                            A realtime update was missed.
                            Synchronizing with the server...
                        </p>
                    )}

                    {!boardState.isConsistent && (
                        <div
                            role="alert"
                            className="
                                space-y-3 rounded-xl
                                border border-rose-400/40
                                bg-rose-500/10 p-4
                                text-center text-sm text-rose-200
                            "
                        >
                            <p>
                                The move sequence could not be verified.
                                Moves are temporarily disabled.
                            </p>

                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                    void gameQuery.refetch();
                                }}
                            >
                                Reload Game State
                            </Button>
                        </div>
                    )}


                    <GomokuBoard
                        mode={
                            !isActive
                                ? 'finished'
                                : isSpectator
                                    ? 'spectator'
                                    : 'interactive'
                        }
                        stones={boardState.stones}
                        lastMoveId={boardState.lastMoveId}
                        winningLine={boardState.winningLine}
                        interactive={canPlaceStone}
                        isSubmitting={placeMove.isPending}
                        previewColor={previewColor}
                        onPlaceStone={placeMove.submitMove}
                    />


                    {placeMove.isError && (
                        <p
                            role="alert"
                            className="
                                rounded-xl border border-rose-400/30
                                bg-rose-500/10 px-4 py-3
                                text-center text-sm text-rose-200
                            "
                        >
                            {toApiError(placeMove.error).message}
                        </p>
                    )}

                    <div className="flex flex-wrap justify-center gap-4 text-xs text-slate-300">
                        <span>
                            Moves: {game.lastMoveNumber}
                        </span>

                        <span>
                            {isMyTurn
                                ? 'Choose an empty intersection'
                                : isActive
                                    ? 'Board waiting for next move'
                                    : 'Match complete'}
                        </span>
                    </div>
                </section>

                <aside className="min-w-0 space-y-4">

                    <SpectatorPanel
                        count={spectatorCount}
                        isSpectator={isSpectator}
                        isLive={isActive}
                        canWatchLive={canWatchLive}
                    />


                    <MoveHistory
                        moves={
                            boardState.isConsistent
                                ? moves
                                : []
                        }
                        blackPlayerId={game.blackPlayerId}
                    />

                    <GameChatPanel
                        gameId={game.gameId}
                        canRead={canReadChat}
                        canSend={canSendChat}
                        isSpectator={isSpectator}
                    />
                </aside>
            </div>

            {/* centervictory, defeat, or draw modal */}
            {game.status === GameStatus.Finished && (
                <GameResultModal
                    open={isResultOpen}
                    game={game}
                    room={room}
                    viewerUserId={user?.id}
                    onClose={() => {
                        setDismissedResultGameId(game.gameId);
                    }}
                />
            )}
        </div>
    );
}