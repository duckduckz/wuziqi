import { useState } from 'react';

import {
    ArrowLeft,
    Bot,
    Flag,
    RotateCcw,
    Trophy,
    UserRound,
} from 'lucide-react';

import { Link, useParams } from 'react-router';

import { GameStatus, type PlaceAiMoveRequest } from '@/types/api';

import {
    Button,
    ErrorState,
    InkSectionTitle,
    Spinner,
} from '@/components/ui';

import { toApiError } from '@/lib/api/apiError';

import { GomokuBoard } from '@/features/game/components/board/GomokuBoard';

import { toBoardLabel } from '@/features/game/utils/boardCoordinates';

import { AiGameStatus } from '../components/AiGameStatus';
import { AiResultModal } from '../components/AiResultModal';

import { useAiGame } from '../hooks/useAiGame';
import { useAiMove } from '../hooks/useAiMove';

import { getAiMoveLabel, mapAiBoard } from '../utils/aiBoardMapper';
import { getDifficultyName } from '../utils/aiDifficulty';
import { AiOpponentCard } from '../components/AiOpponentCard';


export function AiGamePage() {
    const { matchId } =
        useParams<'matchId'>();

    const [dismissedResultId, setDismissedResultId] =
        useState<string | null>(null);

    const [confirmResign, setConfirmResign] =
        useState(false);

    const matchQuery = useAiGame(matchId);
    const match = matchQuery.data;

    const {
        submitMove,
        moveMutation,
        resignMutation,
    } = useAiMove(matchId);

    if (!matchId) {
        return (
            <ErrorState
                title="Invalid AI match"
                message="The AI match ID is missing."
            />
        );
    }

    if (matchQuery.isPending) {
        return (
            <div className="ink-ai-game__loading">
                <Spinner
                    size="lg"
                    label="Loading AI match"
                />
            </div>
        );
    }

    if (matchQuery.isError || !match) {
        return (
            <div className="ink-ai-game__load-error">
                <ErrorState
                    title="Unable to load AI match"
                    message={
                        matchQuery.error
                            ? toApiError(
                                matchQuery.error
                            ).message
                            : 'AI match was not found.'
                    }
                    onRetry={() => {
                        void matchQuery.refetch();
                    }}
                />

                <Link
                    to="/play"
                    className="ink-ai-game__back"
                >
                    Return to AI Setup
                </Link>
            </div>
        );
    }

    const board = mapAiBoard(match);

    const isActive =
        match.status === GameStatus.Active;

    const isThinking =
        moveMutation.isPending ||
        resignMutation.isPending;

    const canPlaceStone =
        isActive &&
        board.isConsistent &&
        match.lastMoveNumber % 2 === 0 &&
        !isThinking;

    const isResultOpen =
        !isActive &&
        dismissedResultId !== match.id;

    function handlePlaceStone(
        position: {
            row: number;
            column: number;
        }
    ): void {
        if (!match || !canPlaceStone) {
            return;
        }

        const request: PlaceAiMoveRequest = {
            row: position.row,
            column: position.column,
            expectedMoveNumber:
                match.lastMoveNumber,
        };

        submitMove(request);
    }

    return (
        <div
            className="ink-ui ink-ai-game"
            data-ink-theme="dark"
        >
            <header className="ink-ai-game__header">
                <div className="ink-ai-game__navigation">
                    <Link
                        to="/play"
                        className="ink-ai-game__back"
                    >
                        <ArrowLeft
                            size={16}
                            aria-hidden="true"
                        />

                        AI Setup
                    </Link>

                    <Link
                        to="/lobby"
                        className="ink-ai-game__back"
                    >
                        Lobby
                    </Link>

                    {/* {!isActive && (
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                                setDismissedResultId(null);
                            }}
                        >
                            <Trophy
                                size={16}
                                aria-hidden="true"
                            />

                            View Result
                        </Button>
                    )} */}
                </div>

                <div className="ink-ai-game__heading">
                    <div>
                        <h1 className="ink-ai-game__title">
                            AI Match
                        </h1>

                    </div>

                    <span className="ink-ai-game__mode">
                        <Bot
                            size={17}
                            aria-hidden="true"
                        />

                        Play vs AI
                    </span>
                </div>
            </header>

            <AiGameStatus
                match={match}
                isThinking={isThinking}
            />

            <div className="ink-ai-game__layout">

                <section
                    className="ink-ai-game__board-column"
                    aria-label="AI Gomoku board"
                >
                    {!board.isConsistent && (
                        <div
                            role="alert"
                            className="ink-ai-game__notice ink-ai-game__notice--error"
                        >
                            <p>
                                The AI move sequence could not
                                be verified. Moves are disabled
                                until the match is reloaded.
                            </p>

                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                    void matchQuery.refetch();
                                }}
                            >
                                Reload Match
                            </Button>
                        </div>
                    )}

                    <GomokuBoard
                        stones={board.stones}
                        lastMoveId={board.lastMoveId}
                        winningLine={board.winningLine}
                        interactive={canPlaceStone}
                        isSubmitting={isThinking}
                        onPlaceStone={handlePlaceStone}
                        previewColor="black"
                        className="ink-ai-game__board"
                    />

                    {moveMutation.isError && (
                        <p
                            role="alert"
                            className="ink-ai-game__notice ink-ai-game__notice--error"
                        >
                            {toApiError(
                                moveMutation.error
                            ).message}
                        </p>
                    )}

                    {resignMutation.isError && (
                        <p
                            role="alert"
                            className="ink-ai-game__notice ink-ai-game__notice--error"
                        >
                            {toApiError(
                                resignMutation.error
                            ).message}
                        </p>
                    )}

                    <div className="ink-ai-game__board-footer">
                        <span>
                            {match.lastMoveNumber}
                            {' '}moves played
                        </span>

                        {/* {!isActive && (
                            <Link
                                to="/play"
                                className="ink-ai-game__back"
                            >
                                <RotateCcw
                                    size={14}
                                    aria-hidden="true"
                                />

                                New AI Match
                            </Link>
                        )} */}
                    </div>
                </section>

                {/* Left: match information and actions */}
                <aside
                    className="ink-ai-game__sheet ink-ai-game__left"
                    data-ink-theme="light"
                    aria-label="AI match details and actions"
                >
                    {/* Top left: Match Details */}
                    <section className="ink-ai-game__section">
                        <InkSectionTitle>
                            Match Details
                        </InkSectionTitle>

                        <dl className="ink-ai-game__details">
                            <div>
                                <dt>Match ID</dt>
                                <dd>{match.id.slice(0, 8)}</dd>
                            </div>

                            <div>
                                <dt>Board</dt>
                                <dd>15×15</dd>
                            </div>

                            <div>
                                <dt>Difficulty</dt>
                                <dd>{getDifficultyName(match.difficulty)}</dd>
                            </div>

                            <div>
                                <dt>Total Moves</dt>
                                <dd>{match.lastMoveNumber}</dd>
                            </div>

                            <div>
                                <dt>Started</dt>
                                <dd>
                                    {new Date(
                                        match.startedAt
                                    ).toLocaleString()}
                                </dd>
                            </div>
                        </dl>
                    </section>

                    {/* Bottom left: Game Actions */}
                    <section
                        className="
                            ink-ai-game__section
                            ink-ai-game__section--bottom
                        "
                    >
                        <InkSectionTitle>
                            Game Actions
                        </InkSectionTitle>

                        {isActive ? (
                            !confirmResign ? (
                                <Button
                                    variant="danger"
                                    size="sm"
                                    fullWidth
                                    disabled={isThinking}
                                    onClick={() => {
                                        setConfirmResign(true);
                                    }}
                                >
                                    <Flag
                                        size={16}
                                        aria-hidden="true"
                                    />

                                    Resign
                                </Button>
                            ) : (
                                <div className="ink-ai-game__resign-confirm">
                                    <p>
                                        Are you sure you want to resign?
                                        This match will end.
                                    </p>

                                    <div className="ink-ai-game__action-buttons">
                                        <Button
                                            variant="danger"
                                            size="sm"
                                            isLoading={
                                                resignMutation.isPending
                                            }
                                            disabled={isThinking}
                                            onClick={() => {
                                                resignMutation.mutate(
                                                    undefined,
                                                    {
                                                        onSuccess: () => {
                                                            setConfirmResign(
                                                                false
                                                            );
                                                        },
                                                    }
                                                );
                                            }}
                                        >
                                            Confirm Resign
                                        </Button>

                                        <Button
                                            variant="outline"
                                            size="sm"
                                            disabled={isThinking}
                                            onClick={() => {
                                                setConfirmResign(false);
                                            }}
                                        >
                                            Cancel
                                        </Button>
                                    </div>
                                </div>
                            )
                        ) : (
                            <div className="ink-ai-game__finished-actions">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    fullWidth
                                    onClick={() => {
                                        setDismissedResultId(null);
                                    }}
                                >
                                    <Trophy
                                        size={16}
                                        aria-hidden="true"
                                    />

                                    View Result
                                </Button>

                                <Link
                                    to="/play"
                                    className="ink-ai-game__action-link"
                                >
                                    <RotateCcw
                                        size={16}
                                        aria-hidden="true"
                                    />

                                    New AI Match
                                </Link>
                            </div>
                        )}
                    </section>
                </aside>


                {/* Right: ink move records */}

                <aside
                    className="ink-ai-game__sheet ink-ai-game__right"
                    data-ink-theme="light"
                    aria-label="AI match players and history"
                >
                    {/* Top right: Players */}
                    <section className="ink-ai-game__section">
                        <InkSectionTitle>
                            Players
                        </InkSectionTitle>

                        <div className="ink-ai-game__player-row">
                            <span className="ink-ai-game__human-avatar">
                                <UserRound
                                    size={25}
                                    aria-hidden="true"
                                />
                            </span>

                            <span className="ink-ai-game__player-details">
                                <strong>You</strong>
                                <small>Black Stones</small>
                            </span>

                            <span
                                className="ink-ai-game__stone"
                                data-color="black"
                                aria-label="Black stone"
                            />
                        </div>

                        <div
                            className="ink-ai-game__vs"
                            aria-hidden="true"
                        >
                            VS
                        </div>

                        <AiOpponentCard
                            difficulty={match.difficulty}
                            isThinking={isThinking}
                        />
                    </section>

                    {/* Bottom right: Move History */}
                    <section
                        className="
                            ink-ai-game__section
                            ink-ai-game__section--bottom
                            ink-ai-game__section--history
                        "
                    >
                        <InkSectionTitle>
                            Move History
                        </InkSectionTitle>

                        {match.moves.length === 0 ? (
                            <p className="ink-ai-game__empty">
                                No moves yet. You play first.
                            </p>
                        ) : (
                            <ol
                                aria-label="AI move history"
                                className="ink-ai-game__moves"
                            >
                                {match.moves.map((move) => (
                                    <li
                                        key={move.id}
                                        className="ink-ai-game__move"
                                    >
                                        <span>
                                            {move.moveNumber}.
                                        </span>

                                        <span>
                                            {getAiMoveLabel(move)}
                                        </span>

                                        <strong>
                                            {toBoardLabel(
                                                move.row,
                                                move.column
                                            )}
                                        </strong>

                                        <span
                                            className="
                                                ink-ai-game__stone
                                                ink-ai-game__stone--small
                                            "
                                            data-color={
                                                move.isBot
                                                    ? 'white'
                                                    : 'black'
                                            }
                                            aria-label={
                                                move.isBot
                                                    ? 'White stone'
                                                    : 'Black stone'
                                            }
                                        />
                                    </li>
                                ))}
                            </ol>
                        )}
                    </section>
                </aside>

            </div>

            {!isActive && (
                <AiResultModal
                    open={isResultOpen}
                    match={match}
                    onClose={() => {
                        setDismissedResultId(match.id);
                    }}
                />
            )}
        </div>
    );
}
