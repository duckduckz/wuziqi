import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Grid3X3, Trophy } from 'lucide-react';
import { Link, useParams } from 'react-router';

import { ErrorState, InkDivider, InkSectionTitle, Spinner } from '@/components/ui';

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

import { SpectatorBadge } from '../components/SpectatorBadge';
import { SpectatorPanel } from '../components/SpectatorPanel';
import { GameResultModal } from '../components/GameResultModal';

import { useGame } from '../hooks/useGame';
import { useGameMoves } from '../hooks/useGameMoves';
import { usePlaceMove } from '../hooks/usePlaceMove';
import { useGameBoardState } from '../hooks/useGameBoardState';
import { useGameSubscription } from '../hooks/useGameSubscription';

import { useSpectatorMode } from '../hooks/useSpectatorMode';
import { useSpectatorCount } from '../hooks/useSpectatorCount';

export function GamePage() {
    const { gameId } = useParams<'gameId'>();

    const [dismissedResultGameId, setDismissedResultGameId] =
        useState<string | null>(null);


    const {
        user,
        isRegistered,
    } = useAuth();


    const gameQuery = useGame(gameId);
    const game = gameQuery.data;

    const roomQuery = useQuery({
        queryKey: queryKeys.rooms.detail(
            game?.roomId ?? 'missing'
        ),

        queryFn: ({ signal }) => {
            if (!game) {
                throw new Error(
                    'Game details are unavailable.'
                );
            }

            return roomsApi.getRoom(
                game.roomId,
                signal
            );
        },

        enabled: Boolean(game?.roomId),

        staleTime: 10_000,

        refetchInterval:
            game?.status === GameStatus.Active
                ? 15_000
                : false,
    });

    /*board mapping.*/
    const boardState = useGameBoardState(game);
    const moves = useGameMoves(game);

    const placeMove = usePlaceMove(gameId);

    /*missed-event gap protection.*/
    const { hasEventGap } = useGameSubscription(
        gameId,
        game
    );

    /*spectator permissions.*/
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

    const isActive =
        game?.status === GameStatus.Active;

    const isResultOpen =
        game?.status === GameStatus.Finished &&
        dismissedResultGameId !== game.gameId;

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

    /*game chat permissions.*/

    const canReadChat =
        isRegistered &&
        (
            isPlayer ||
            (
                isSpectator &&
                canWatchLive &&
                isActive
            )
        );


    const canSendChat = Boolean(
        isActive && canReadChat
    );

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
            <div className="ink-game__loading">
                <Spinner
                    size="lg"
                    label="Loading game"
                />
            </div>
        );
    }

    if (gameQuery.isError || !game) {
        return (
            <div className="ink-ui ink-game space-y-5">
                <ErrorState
                    title="Unable to load game"
                    message={
                        gameQuery.error
                            ? toApiError(
                                gameQuery.error
                            ).message
                            : 'Game not found.'
                    }
                    onRetry={() => {
                        void gameQuery.refetch();
                    }}
                />

                <Link
                    to="/lobby"
                    className="ink-game__header-link"
                >
                    <ArrowLeft size={16} />
                    Back to Lobby
                </Link>
            </div>
        );
    }

    const room: RoomDetails | undefined =
        roomQuery.data;

    return (
        <div
            className="ink-ui ink-game"
            data-ink-theme="dark"
        >
            {/* heading */}
            <header className="ink-game__header">
                <div className="ink-game__header-top">
                    <div className="ink-game__navigation">
                        <Link
                            to="/lobby"
                            className="ink-game__header-link"
                        >
                            <ArrowLeft
                                size={16}
                                aria-hidden="true"
                            />

                            Back to Lobby
                        </Link>

                        {game.status === GameStatus.Finished && (
                            <Link
                                to={`/rooms/${game.roomId}`}
                                className="ink-game__header-link"
                            >
                                Return to Room
                            </Link>
                        )}

                        {game.status === GameStatus.Finished && (
                            <button
                                type="button"
                                className="ink-game__header-link"
                                onClick={() => {
                                    setDismissedResultGameId(null);
                                }}
                            >
                                <Trophy
                                    size={16}
                                    aria-hidden="true"
                                />

                                View Result
                            </button>
                        )}
                    </div>

                    {isSpectator ? (
                        <SpectatorBadge
                            count={spectatorCount}
                            isSpectator
                            isLive={isActive}
                        />
                    ) : (
                        <span
                            className="ink-game__header-state"
                            aria-live="polite"
                        >
                            {!isActive
                                ? 'Match Complete'
                                : isMyTurn
                                    ? 'Your Turn'
                                    : 'Waiting for Opponent'}
                        </span>
                    )}
                </div>

                <div className="ink-game__heading-group">
                    <div>
                        <h1 className="ink-game__title">
                            Live Match
                        </h1>

                    </div>

                    <div className="ink-game__mode-label">
                        <Grid3X3
                            size={17}
                            aria-hidden="true"
                        />

                        Standard 15×15
                    </div>
                </div>
            </header>

            {/* 3 main areas */}
            <div className="ink-game__layout">

                <section
                    className="ink-game__board-column"
                    aria-label="Gomoku match board"
                >
                    {hasEventGap && (
                        <p
                            role="status"
                            className="ink-game__board-notice"
                        >
                            A realtime update was missed.
                            Synchronizing with the server...
                        </p>
                    )}

                    {!boardState.isConsistent && (
                        <div
                            role="alert"
                            className="
                                ink-game__board-notice
                                ink-game__board-notice--error
                            "
                        >
                            <p>
                                The move sequence could not be
                                verified. Moves are temporarily
                                disabled.
                            </p>

                            <button
                                type="button"
                                className="ink-game__retry"
                                onClick={() => {
                                    void gameQuery.refetch();
                                }}
                            >
                                Reload Game State
                            </button>
                        </div>
                    )}

                    {/* SVG board */}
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
                                ink-game__board-notice
                                ink-game__board-notice--error
                            "
                        >
                            {toApiError(
                                placeMove.error
                            ).message}
                        </p>
                    )}

                    <div className="ink-game__board-footer">
                        <span>
                            Moves: {game.lastMoveNumber}
                        </span>

                        <span
                            className="ink-game__board-instruction"
                            aria-live="polite"
                        >
                            {isMyTurn
                                ? 'Choose an empty intersection'
                                : isActive
                                    ? 'Board waiting for next move'
                                    : 'Match complete'}
                        </span>
                    </div>
                </section>

                {/* left side information */}

                <aside
                    className="ink-game__sidebar ink-game__left"
                    data-ink-theme="light"
                    aria-label="Game information and actions"
                >
                    <div className="ink-game__paper ink-game__paper-sidebar">
                        <GameInfoPanel
                            game={game}
                            room={room}
                        />

                        <InkDivider
                            variant="brush"
                            className="ink-game__divider"
                        />

                        <GamePlayersPanel
                            game={game}
                            room={room}
                            viewerUserId={user?.id}
                        />

                        {isPlayer && isActive && (
                            <>
                                <InkDivider
                                    variant="brush"
                                    className="ink-game__divider"
                                />

                                <section
                                    className="ink-game__section"
                                    aria-label="Game Actions"
                                >
                                    <InkSectionTitle>
                                        Game Actions
                                    </InkSectionTitle>

                                    <GameActions
                                        game={game}
                                        viewerUserId={user?.id}
                                    />
                                </section>
                            </>
                        )}
                    </div>
                </aside>


                {/* right side information */}

                <aside
                    className="ink-game__sidebar ink-game__right"
                    data-ink-theme="light"
                    aria-label="Match history spectators and chat"
                >
                    <div className="ink-game__paper ink-game__paper-sidebar">
                        <MoveHistory
                            moves={
                                boardState.isConsistent
                                    ? moves
                                    : []
                            }
                            blackPlayerId={game.blackPlayerId}
                        />

                        <InkDivider
                            variant="brush"
                            className="ink-game__divider"
                        />

                        <SpectatorPanel
                            count={spectatorCount}
                            isSpectator={isSpectator}
                            isLive={isActive}
                            canWatchLive={canWatchLive}
                        />

                        <InkDivider
                            variant="brush"
                            className="ink-game__divider"
                        />

                        <GameChatPanel
                            gameId={game.gameId}
                            canRead={canReadChat}
                            canSend={canSendChat}
                            isSpectator={isSpectator}
                        />
                    </div>
                </aside>

            </div>

            {/* keep original result modal */}
            {game.status === GameStatus.Finished && (
                <GameResultModal
                    open={isResultOpen}
                    game={game}
                    room={room}
                    viewerUserId={user?.id}
                    onClose={() => {
                        setDismissedResultGameId(
                            game.gameId
                        );
                    }}
                />
            )}
        </div>
    );
}
