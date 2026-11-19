import { useState } from 'react';

import {
    ArrowLeft,
    Bot,
    Flag,
    RotateCcw,
    Trophy,
    UserRound,
} from 'lucide-react';

import {
    Link,
    useParams,
} from 'react-router';

import {
    GameStatus,
    type PlaceAiMoveRequest,
} from '@/types/api';

import {
    Button,
    ErrorState,
    Panel,
    Spinner,
} from '@/components/ui';

import { toApiError } from '@/lib/api/apiError';

import { GomokuBoard } from '@/features/game/components/board/GomokuBoard';

import { toBoardLabel } from '@/features/game/utils/boardCoordinates';

import { AiOpponentCard } from '../components/AiOpponentCard';
import { AiGameStatus } from '../components/AiGameStatus';
import { AiResultModal } from '../components/AiResultModal';

import { useAiGame } from '../hooks/useAiGame';
import { useAiMove } from '../hooks/useAiMove';

import {
    getAiMoveLabel,
    mapAiBoard,
} from '../utils/aiBoardMapper';

export function AiGamePage() {
    const { matchId } = useParams<'matchId'>();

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
            <div className="flex min-h-96 items-center justify-center">
                <Spinner
                    size="lg"
                    label="Loading AI match"
                />
            </div>
        );
    }

    if (matchQuery.isError || !match) {
        return (
            <div className="space-y-4">
                <ErrorState
                    title="Unable to load AI match"
                    message={
                        matchQuery.error
                            ? toApiError(matchQuery.error).message
                            : 'AI match was not found.'
                    }
                    onRetry={() => {
                        void matchQuery.refetch();
                    }}
                />

                <Link
                    to="/play"
                    className="text-sm text-cyan-300 hover:underline"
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
            expectedMoveNumber: match.lastMoveNumber,
        };

        submitMove(request);
    }

    return (
        <div className="space-y-5">
            {/* Header */}
            <div
                className="
                    flex flex-wrap items-center
                    justify-between gap-4
                "
            >
                <div className="flex flex-wrap items-center gap-3">
                    <Link
                        to="/play"
                        className="
                            inline-flex items-center gap-2
                            text-sm text-cyan-200
                            hover:text-white
                        "
                    >
                        <ArrowLeft size={16} />
                        AI Setup
                    </Link>

                    <Link
                        to="/lobby"
                        className="
                            inline-flex items-center gap-2
                            text-sm text-slate-300
                            hover:text-white
                        "
                    >
                        Lobby
                    </Link>

                    {!isActive && (
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                                setDismissedResultId(null);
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
                        rounded-xl border
                        border-cyan-400/50
                        bg-[#0b2548]/85
                        px-4 py-2
                        text-sm font-bold text-white
                    "
                >
                    <Bot
                        size={19}
                        className="text-cyan-300"
                    />
                    Play vs AI
                </div>
            </div>

            <AiGameStatus
                match={match}
                isThinking={isThinking}
            />

            <div
                className="
                    grid items-start gap-5
                    xl:grid-cols-[250px_minmax(0,1fr)_300px]
                "
            >
                {/* Left: player and AI */}
                <aside className="min-w-0 space-y-4">
                    <Panel title="Players">
                        <div className="space-y-4">
                            <div
                                className="
                                    rounded-xl border
                                    border-cyan-400/40
                                    bg-[#102951]/70 p-4
                                "
                            >
                                <div className="flex items-center gap-3">
                                    <UserRound
                                        size={28}
                                        className="text-cyan-300"
                                    />

                                    <div>
                                        <p className="font-bold text-white">
                                            You
                                        </p>

                                        <p className="text-xs text-slate-300">
                                            Black Stones
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <p className="text-center font-black text-cyan-300">
                                VS
                            </p>

                            <AiOpponentCard
                                difficulty={match.difficulty}
                                isThinking={isThinking}
                            />
                        </div>
                    </Panel>

                    {isActive && (
                        <Panel title="Game Actions">
                            {!confirmResign ? (
                                <Button
                                    variant="danger"
                                    size="sm"
                                    fullWidth
                                    disabled={isThinking}
                                    onClick={() => {
                                        setConfirmResign(true);
                                    }}
                                >
                                    <Flag size={16} />
                                    Resign
                                </Button>
                            ) : (
                                <div className="space-y-3">
                                    <p className="text-sm text-rose-200">
                                        Are you sure you want to resign?
                                        This match will end.
                                    </p>

                                    <div className="flex flex-wrap gap-2">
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
                                                            setConfirmResign(false);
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
                            )}
                        </Panel>
                    )}

                    <Panel title="Match Details">
                        <div className="space-y-2 text-sm text-slate-300">
                            <p>
                                Match ID: {match.id.slice(0, 8)}
                            </p>

                            <p>
                                Board: 15×15
                            </p>

                            <p>
                                Total moves: {match.lastMoveNumber}
                            </p>

                            <p>
                                Started: {new Date(
                                    match.startedAt
                                ).toLocaleString()}
                            </p>
                        </div>
                    </Panel>
                </aside>

                {/* Center: shared Gomoku board */}
                <section className="min-w-0 space-y-4">
                    {!board.isConsistent && (
                        <div
                            role="alert"
                            className="
                                space-y-3 rounded-xl
                                border border-rose-400/40
                                bg-rose-500/10 p-4
                                text-center
                            "
                        >
                            <p className="text-sm text-rose-200">
                                The AI move sequence could not be verified.
                                Moves are disabled until the match is reloaded.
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
                    />

                    {moveMutation.isError && (
                        <div
                            role="alert"
                            className="
                                rounded-xl border
                                border-rose-400/40
                                bg-rose-500/10 p-4
                                text-sm text-rose-200
                            "
                        >
                            {toApiError(moveMutation.error).message}
                        </div>
                    )}

                    {resignMutation.isError && (
                        <div
                            role="alert"
                            className="
                                rounded-xl border
                                border-rose-400/40
                                bg-rose-500/10 p-4
                                text-sm text-rose-200
                            "
                        >
                            {toApiError(resignMutation.error).message}
                        </div>
                    )}

                    <div className="flex flex-wrap justify-center gap-3">
                        <span className="text-xs text-slate-300">
                            {match.lastMoveNumber} moves played
                        </span>

                        {!isActive && (
                            <Link
                                to="/play"
                                className="
                                    inline-flex items-center gap-1
                                    text-xs font-semibold
                                    text-cyan-200 hover:text-white
                                "
                            >
                                <RotateCcw size={14} />
                                New AI Match
                            </Link>
                        )}
                    </div>
                </section>

                {/* Right: history */}
                <aside className="min-w-0 space-y-4">
                    <Panel title="Move History">
                        {match.moves.length === 0 ? (
                            <p className="py-8 text-center text-sm text-slate-400">
                                No moves yet. You play first.
                            </p>
                        ) : (
                            <ol
                                aria-label="AI move history"
                                className="
                                    max-h-[440px] space-y-1
                                    overflow-y-auto pr-1
                                "
                            >
                                {match.moves.map((move) => (
                                    <li
                                        key={move.id}
                                        className="
                                            flex items-center
                                            justify-between gap-3
                                            rounded-lg border-b
                                            border-white/10
                                            px-2 py-2 text-xs
                                            text-slate-200
                                        "
                                    >
                                        <span>
                                            {move.moveNumber}.
                                            {' '}
                                            {getAiMoveLabel(move)}
                                        </span>

                                        <span className="font-bold">
                                            {toBoardLabel(
                                                move.row,
                                                move.column
                                            )}
                                        </span>

                                        <span
                                            aria-label={
                                                move.isBot
                                                    ? 'White stone'
                                                    : 'Black stone'
                                            }
                                            className={`
                                                h-3 w-3 rounded-full
                                                ${
                                                    move.isBot
                                                        ? 'bg-white'
                                                        : 'bg-slate-950'
                                                }
                                            `}
                                        />
                                    </li>
                                ))}
                            </ol>
                        )}
                    </Panel>

                    <Panel title="AI Practice">
                        <p className="text-sm leading-6 text-slate-300">
                            CloudBoard AI uses your selected
                            difficulty to choose its responses.
                            Matches are saved automatically and
                            do not affect multiplayer Elo.
                        </p>
                    </Panel>
                </aside>
            </div>

            {/* Finished AI result */}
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